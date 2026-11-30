import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { form, FormField, FormRoot, maxLength, minLength, required, validate } from '@angular/forms/signals';
import { DialogoService } from '../../../shared/services/dialogo-service';
import { CambioPassword, UsuarioService } from '../../../shared/services/usuario-service';

const VACIO: CambioPassword = { password_actual: '', password_nueva: '', password_confirmacion: '' };

@Component({
  imports: [MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, FormRoot, FormField],
  selector: 'app-frm-cambiar-password',
  styleUrl: './frm-cambiar-password.css',
  templateUrl: './frm-cambiar-password.html',
})
export class FrmCambiarPassword {
  private readonly srv = inject(UsuarioService);
  private readonly dialogos = inject(DialogoService);
  private readonly modelo = signal<CambioPassword>({ ...VACIO });

  protected readonly frm = form(this.modelo, (s) => {
    required(s.password_actual, { message: 'La contraseña actual es obligatoria' });
    required(s.password_nueva, { message: 'La contraseña nueva es obligatoria' });
    minLength(s.password_nueva, 8, { message: 'Mínimo 8 caracteres' });
    maxLength(s.password_nueva, 64, { message: 'Máximo 64 caracteres' });
    validate(s.password_nueva, ({ value, valueOf }) =>
      value() !== '' && value() === valueOf(s.password_actual)
        ? { kind: 'igual', message: 'Debe ser distinta de la actual' }
        : null);
    required(s.password_confirmacion, { message: 'Confirme la contraseña nueva' });
    validate(s.password_confirmacion, ({ value, valueOf }) =>
      value() !== valueOf(s.password_nueva)
        ? { kind: 'distinta', message: 'La confirmación no coincide' }
        : null);
  }, {
    submission: {
      action: async () => {
        this.dialogos.ejecutar(this.srv.cambiarPassword(this.modelo()), 'Contraseña actualizada',
          () => this.frm().reset({ ...VACIO }));
      }
    }
  });
}