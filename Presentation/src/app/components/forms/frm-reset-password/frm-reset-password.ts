import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { form, FormField, FormRoot, maxLength, minLength, required } from '@angular/forms/signals';

@Component({
  imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, FormRoot, FormField],
  selector: 'app-frm-reset-password',
  styleUrl: './frm-reset-password.css',
  templateUrl: './frm-reset-password.html',
})
export class FrmResetPassword {
  private readonly dialogRef = inject(MatDialogRef<FrmResetPassword, string>);
  protected readonly nombre = inject<{ nombre: string }>(MAT_DIALOG_DATA).nombre;
  private readonly modelo = signal({ password_temporal: '' });

  protected readonly frm = form(this.modelo, (s) => {
    required(s.password_temporal, { message: 'La contraseña temporal es obligatoria' });
    minLength(s.password_temporal, 8, { message: 'Mínimo 8 caracteres' });
    maxLength(s.password_temporal, 64, { message: 'Máximo 64 caracteres' });
  }, {
    submission: {
      action: async () => this.dialogRef.close(this.modelo().password_temporal)
    }
  });
}