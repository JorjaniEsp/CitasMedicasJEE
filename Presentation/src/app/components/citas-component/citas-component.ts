import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { Roles } from '../../shared/models/roles';
import { AuthService } from '../../shared/services/auth.service';
import { CitaService } from '../../shared/services/cita-service';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Observable } from 'rxjs';
import { CitaInput, CitaModel, FiltroCitas } from '../../shared/models/cita-model';import { DialogoGeneral } from '../forms/dialogo-general/dialogo-general';
import { FrmCita } from '../forms/frm-cita/frm-cita';

const FILTRO_VACIO: FiltroCitas = {
  estado: '', medico_id: '', paciente_id: '', fecha_desde: '', fecha_hasta: ''
};

@Component({
  imports: [MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule,
    MatPaginatorModule, MatSelectModule, MatTableModule, MatIconModule],
  selector: 'app-citas-component',
  styleUrl: './citas-component.css',
  templateUrl: './citas-component.html',
})
export class CitasComponent implements OnInit {
  private readonly auth = inject(AuthService);
  protected readonly srv = inject(CitaService);

  protected readonly esAdmin = computed(() => this.auth.userActualS().rol_id === Roles.Admin);
  private readonly dialog = inject(MatDialog);

  protected readonly esPaciente = computed(() => this.auth.userActualS().rol_id === Roles.Paciente);
  protected readonly columnas = ['id', 'fecha_hora', 'paciente_nombre', 'medico_nombre', 'estado', 'motivo', 'acciones'];
  
  protected readonly estados = ['Programada', 'Completada', 'Cancelada'];
  protected readonly filtro = signal<FiltroCitas>({ ...FILTRO_VACIO });
  protected readonly pageIndex = signal(0);
  protected readonly pageSize = signal(5);

  private readonly recurso = computed(() => this.esAdmin() ? this.srv.citas : this.srv.misCitas);

  protected readonly citas = computed(() => {
    const recurso = this.recurso();
    return recurso.hasValue() ? recurso.value().data : [];
  });
  protected readonly total = computed(() =>
    this.srv.citas.hasValue() ? this.srv.citas.value().pagination?.total ?? 0 : 0);
  protected readonly cargando = computed(() => this.recurso().isLoading());
  protected readonly error = computed(() => {
    const fallo = this.recurso().error() as HttpErrorResponse | undefined;
    return fallo ? fallo.error?.error ?? 'No se pudieron cargar las citas.' : null;
  });

  ngOnInit(): void {
    if (this.esAdmin()) {
      this.srv.cargarListas();
      this.limpiar();
    } else {
      this.srv.cargarMisCitas();
    }
  }

  protected cambiar(campo: keyof FiltroCitas, valor: string): void {
    this.filtro.update((f) => ({ ...f, [campo]: valor }));
    this.aplicar();
  }

  protected limpiar(): void {
    this.filtro.set({ ...FILTRO_VACIO });
    this.aplicar();
  }

  protected onPage(evento: PageEvent): void {
    this.pageIndex.set(evento.pageIndex);
    this.pageSize.set(evento.pageSize);
    this.srv.paginar(evento.pageIndex * evento.pageSize, evento.pageSize);
  }

  private aplicar(): void {
    this.pageIndex.set(0);
    this.srv.filtrar(this.filtro());
  }

    protected abrirFormulario(cita?: CitaModel): void {
    this.dialog.open(FrmCita, { width: '35rem', data: { cita }, disableClose: true })
      .afterClosed().subscribe((datos?: CitaInput) => {
        if (datos) {
          this.ejecutar(this.srv.guardar(datos, cita?.id), cita ? 'Cita actualizada' : 'Cita creada');
        }
      });
  }

  protected completar(cita: CitaModel): void {
    this.ejecutar(this.srv.completar(cita.id), 'Cita marcada como atendida');
  }

  protected cancelar(cita: CitaModel): void {
    this.confirmar(`¿Cancelar la cita ${cita.id}?`, 'Sí, cancelar',
      () => this.ejecutar(this.srv.cancelar(cita.id), 'Cita cancelada'));
  }

  protected eliminar(cita: CitaModel): void {
    this.confirmar(`¿Eliminar la cita ${cita.id}?`, 'Eliminar',
      () => this.ejecutar(this.srv.eliminar(cita.id), 'Cita eliminada'));
  }

  private confirmar(texto: string, textoAceptar: string, accion: () => void): void {
    this.dialog.open(DialogoGeneral, {
      data: { icono: 'warning', texto, textoAceptar, textoCancelar: 'Volver' }
    }).afterClosed().subscribe((confirmado) => {
      if (confirmado === true) {
        accion();
      }
    });
  }

  private ejecutar(peticion: Observable<unknown>, mensaje: string): void {
    peticion.subscribe({
      next: () => {
        this.recurso().reload();
        this.avisar('check', mensaje);
      },
      error: (fallo: HttpErrorResponse) => {
        const errores = fallo.error?.errors;
        this.avisar('error', errores
          ? Object.values(errores).join(' ')
          : fallo.error?.error ?? 'No se pudo completar la operación.');
      },
    });
  }

  private avisar(icono: string, texto: string): void {
    this.dialog.open(DialogoGeneral, { data: { icono, texto, textoAceptar: 'Aceptar' } });
  }
}