import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { AdminInput, AdminModel } from '../../shared/models/admin-model';
import { AdminService } from '../../shared/services/admin-service';
import { AuthService } from '../../shared/services/auth.service';
import { DialogoService } from '../../shared/services/dialogo-service';
import { FrmAdmin } from '../forms/frm-admin/frm-admin';
import { UsuarioService } from '../../shared/services/usuario-service';

@Component({
  imports: [MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule,
    MatInputModule, MatPaginatorModule, MatTableModule],
  selector: 'app-admin-component',
  styleUrl: './admin-component.css',
  templateUrl: './admin-component.html',
})
export class AdminComponent implements OnInit {
  protected readonly srv = inject(AdminService);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly dialogos = inject(DialogoService);

  protected readonly columnas = ['id', 'nombre_completo', 'username', 'acciones'];
  protected readonly pageIndex = signal(0);
  protected readonly pageSize = signal(5);

  private readonly usuarios = inject(UsuarioService);

  protected resetear(admin: AdminModel): void {
    this.usuarios.resetearPassword(admin.usuario_id, admin.nombre_completo);
  }

  protected readonly admins = computed(() =>
    this.srv.admins.hasValue() ? this.srv.admins.value().data : []);
  protected readonly total = computed(() =>
    this.srv.admins.hasValue() ? this.srv.admins.value().pagination.total : 0);

  ngOnInit(): void {
    this.buscar('');
  }

  protected buscar(nombre: string): void {
    this.pageIndex.set(0);
    this.srv.filtrar(nombre);
  }

  protected onPage(evento: PageEvent): void {
    this.pageIndex.set(evento.pageIndex);
    this.pageSize.set(evento.pageSize);
    this.srv.paginar(evento.pageIndex * evento.pageSize, evento.pageSize);
  }

  protected esPropio(admin: AdminModel): boolean {
    return admin.usuario_id === Number(this.auth.userActualS().id);
  }

  protected abrirFormulario(admin?: AdminModel): void {
    this.dialog.open(FrmAdmin, { width: '30rem', data: { admin }, disableClose: true })
      .afterClosed().subscribe((datos?: AdminInput) => {
        if (datos) {
          this.ejecutar(this.srv.guardar(datos, admin?.id),
            admin ? 'Administrador actualizado' : 'Administrador creado');
        }
      });
  }

  protected eliminar(admin: AdminModel): void {
    this.dialogos.confirmar(`¿Eliminar a ${admin.nombre_completo}?`, 'Eliminar',
      () => this.ejecutar(this.srv.eliminar(admin.id), 'Administrador eliminado'));
  }

  private ejecutar(peticion: ReturnType<AdminService['guardar']>, mensaje: string): void {
    this.dialogos.ejecutar(peticion, mensaje, () => this.srv.admins.reload());
  }
}