import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { PacienteInput, PacienteModel } from '../../shared/models/paciente-model';
import { DialogoService } from '../../shared/services/dialogo-service';
import { PacienteService } from '../../shared/services/paciente-service';
import { FrmPaciente } from '../forms/frm-paciente/frm-paciente';
import { UsuarioService } from '../../shared/services/usuario-service';

@Component({
  imports: [MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule,
    MatInputModule, MatPaginatorModule, MatTableModule],
  selector: 'app-paciente-component',
  styleUrl: './paciente-component.css',
  templateUrl: './paciente-component.html',
})
export class PacienteComponent implements OnInit {
  protected readonly srv = inject(PacienteService);
  private readonly dialog = inject(MatDialog);
  private readonly dialogos = inject(DialogoService);

  protected readonly columnas = ['cedula', 'nombre_completo', 'fecha_nacimiento', 'telefono', 'acciones'];
  protected readonly pageIndex = signal(0);
  protected readonly pageSize = signal(5);

  private readonly usuarios = inject(UsuarioService);

  protected resetear(paciente: PacienteModel): void {
    this.usuarios.resetearPassword(paciente.usuario_id, paciente.nombre_completo);
  }

  protected readonly pacientes = computed(() =>
    this.srv.pacientes.hasValue() ? this.srv.pacientes.value().data : []);
  protected readonly total = computed(() =>
    this.srv.pacientes.hasValue() ? this.srv.pacientes.value().pagination.total : 0);

  ngOnInit(): void {
    this.buscar('', '');
  }

  protected buscar(nombre: string, cedula: string): void {
    this.pageIndex.set(0);
    this.srv.filtrar(nombre, cedula);
  }

  protected onPage(evento: PageEvent): void {
    this.pageIndex.set(evento.pageIndex);
    this.pageSize.set(evento.pageSize);
    this.srv.paginar(evento.pageIndex * evento.pageSize, evento.pageSize);
  }

  protected verDetalle(paciente: PacienteModel): void {
    this.dialog.open(FrmPaciente, { width: '30rem', data: { paciente, soloLectura: true } });
  }

  protected abrirFormulario(paciente?: PacienteModel): void {
    this.dialog.open(FrmPaciente, { width: '30rem', data: { paciente }, disableClose: true })
      .afterClosed().subscribe((datos?: PacienteInput) => {
        if (datos) {
          this.ejecutar(this.srv.guardar(datos, paciente?.id),
            paciente ? 'Paciente actualizado' : 'Paciente creado');
        }
      });
  }

  protected eliminar(paciente: PacienteModel): void {
    this.dialogos.confirmar(
      `¿Eliminar a ${paciente.nombre_completo}? También se borra su historial de citas.`, 'Eliminar',
      () => this.ejecutar(this.srv.eliminar(paciente.id), 'Paciente eliminado'));
  }

  private ejecutar(peticion: ReturnType<PacienteService['guardar']>, mensaje: string): void {
    this.dialogos.ejecutar(peticion, mensaje, () => this.srv.pacientes.reload());
  }
}
