import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MedicoService } from '../../shared/services/medico-service';
import { MedicoCreateInput, MedicoModel } from '../../shared/models/medico-model';
import { FrmMedico } from '../forms/frm-medico/frm-medico';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { DialogoService } from '../../shared/services/dialogo-service';
import { PrintService } from '../../shared/services/print.service';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatExpansionModule } from '@angular/material/expansion';
import { form, FormField } from '@angular/forms/signals';
import { UsuarioService } from '../../shared/services/usuario-service';


type FilterForm = {
  nombre: string;
  especialidad: string;
  licencia: string;
};
@Component({
  imports: [MatCardModule, MatButtonModule, MatIconModule, MatTableModule, 
    MatDialogModule, MatExpansionModule, MatFormFieldModule, MatInputModule,
  FormField, MatPaginatorModule],
  selector: 'app-medico-component',
  styleUrl: './medico-component.css',
  templateUrl: './medico-component.html',
})
export class MedicoComponent implements OnInit {
  buscarID = signal<number | null>(null);
  filtro : { nombre: string; cedula: string; especialidad: string} = { nombre: '', cedula: '', especialidad: ''};
  displayedColumns: string[] = [
    'id',
    'nombre_completo',
    'especialidad_nombre',
    'licencia',
    'telefono',
    'botonera'
  ];
  dataSource = signal<MedicoModel[]>([]);
  srvMedico = inject(MedicoService);
  private readonly srvPrint = inject(PrintService);
  dialog = inject(MatDialog);
  panelFilterState = signal(false);

  private readonly srvUsuario = inject(UsuarioService);
  private readonly dialogos = inject(DialogoService);

  onResetPassw(medico: MedicoModel) {
    this.srvUsuario.resetearPassword(medico.usuario_id!, medico.nombre_completo);
  }

  // Paginación
  readonly opcionesPagina = [5, 10, 20];
  pageIndex = signal(0);
  pageSize = signal(5);
  totalMedicos = computed(() => this.srvMedico.medicos.value()?.pagination?.total ?? 0);

  objFilter = signal<FilterForm>({
    nombre : '',
    especialidad : '',
    licencia: ''
  });

  frmFilter = form(this.objFilter, (s) => {
    s.nombre;
    s.especialidad;
    s.licencia;
  });  


  constructor() {
    effect(() => {
      const respuesta = this.srvMedico.medicos.value();
      if (respuesta !== undefined) {
        this.dataSource.set(respuesta.data);
      }

    });

    effect(() => {
      const id = this.buscarID();
      const respuesta = this.srvMedico.medicoPorId;

      if (id === null) {
        return;
      }

      if (respuesta.status() === 'resolved') {
        const medico = respuesta.value()?.data;


        this.mostrarDialogo('Editar Médico', medico!, false, id);
      } else if (respuesta.status() === 'error') {
        console.error(`No se pudo buscar el médico con ID ${id}:`, respuesta.error());
        alert('No se pudo cargar el médico');
      }
    });
  }
  private resetearFiltro() {
    this.filtro = { nombre: '', cedula: '', especialidad: ''};
    this.filtrarMedicos();
  }
  private filtrarMedicos() {
    this.pageIndex.set(0); // el servicio también vuelve al offset 0
    this.srvMedico.filtrar(this.filtro);
  }
  onPage(evento: PageEvent) {
    this.pageIndex.set(evento.pageIndex);
    this.pageSize.set(evento.pageSize);
    this.srvMedico.paginar(evento.pageIndex * evento.pageSize, evento.pageSize);
  }

  public mostrarDialogo(titulo: string, datos?: MedicoModel, info?: boolean, id?: number) {
    this.dialog.open<FrmMedico, unknown, MedicoCreateInput | false | undefined>(FrmMedico, {
      width: '50vw',
      maxWidth: '35rem',
      data: { title: titulo, data: datos, info },
      disableClose: true
    }).afterClosed().subscribe((medico) => {
      if (medico) {
        this.dialogos.ejecutar(this.srvMedico.guardar(medico, id),
          id === undefined ? 'Datos creados' : 'Datos actualizados',
          () => this.resetearFiltro());
      }
    });
  }

  onCreate() {
    this.buscarID.set(null);

    this.mostrarDialogo('Nuevo Médico');
  }
  onEdit(id: number) {
    // Mismo id que la última vez: la señal no cambia, así que se fuerza la recarga
    // (status pasa a 'reloading' y luego a 'resolved', y el effect vuelve a abrir el diálogo con datos frescos)
    if (this.buscarID() === id) {
      this.srvMedico.medicoPorId.reload();
    }
    this.buscarID.set(id);

    this.srvMedico.buscarPorId(id);
  }

  onInfo(medico: MedicoModel) {
    this.mostrarDialogo('Detalle del médico', medico, true);
  }
  
  onDelete(medico: MedicoModel) {
    this.dialogos.confirmar(`¿Eliminar a ${medico.nombre_completo}?`, 'Eliminar',
      () => this.dialogos.ejecutar(this.srvMedico.eliminar(medico.id!), 'Médico eliminado',
        () => this.srvMedico.medicos.reload()));
  }
  
  onPrint(): void {
    const columnas = ['Id', 'Nombre', 'Especialidad', 'Licencia', 'Teléfono'];
    const filas = this.dataSource().map((fila) => [
      fila.id?.toString() ?? '',
      fila.nombre_completo,
      fila.especialidad_nombre ?? '',
      fila.licencia ?? '',
      fila.telefono ?? ''
    ]);
    this.srvPrint.print(columnas, filas, 'Catálogo de médicos');
  }
  onFilterClose() {
    this.resetearFiltro();
    this.panelFilterState.set(false);
  }
  toggleFilterPanel(): void {
    this.panelFilterState.update((isOpen) => !isOpen);
  }

  onFilterChange() {
    this.filtro.nombre = this.objFilter().nombre;
    this.filtro.especialidad = this.objFilter().especialidad;
    this.filtro.cedula = this.objFilter().licencia;
    // console.log(this.filtro);
    this.filtrarMedicos();
  }

  ngOnInit(): void {
    this.resetearFiltro();
  }
}
