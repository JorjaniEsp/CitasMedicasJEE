import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { AdminInput, AdminModel } from '../../../shared/models/admin-model';

@Component({
  imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, FormRoot, FormField],
  selector: 'app-frm-admin',
  styleUrl: './frm-admin.css',
  templateUrl: './frm-admin.html',
})
export class FrmAdmin {
  private readonly dialogRef = inject(MatDialogRef<FrmAdmin, AdminInput>);
  private readonly admin = inject<{ admin?: AdminModel }>(MAT_DIALOG_DATA).admin;
  protected readonly esNuevo = this.admin === undefined;

  private readonly modelo = signal({
    nombre_completo: this.admin?.nombre_completo ?? '',
    username: this.admin?.username ?? '',
    password: '',
  });

  protected readonly frm = form(this.modelo, (s) => {
    required(s.nombre_completo, { message: 'El nombre es obligatorio' });
    required(s.username, { message: 'El usuario es obligatorio' });
    if (this.esNuevo) {
      required(s.password, { message: 'La contraseña es obligatoria' });
      minLength(s.password, 8, { message: 'Mínimo 8 caracteres' });
    }
  }, {
    submission: {
      action: async () => {
        const { password, ...datos } = this.modelo();
        this.dialogRef.close(this.esNuevo ? { ...datos, password } : datos);
      }
    }
  });
}