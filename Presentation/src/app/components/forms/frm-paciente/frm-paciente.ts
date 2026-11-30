import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { form, FormField, FormRoot, required, validate } from '@angular/forms/signals';
import { matchesPattern } from '../../../shared/helpers/validators';
import { PacienteInput, PacienteModel } from '../../../shared/models/paciente-model';

@Component({
  imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, FormRoot, FormField],
  selector: 'app-frm-paciente',
  styleUrl: './frm-paciente.css',
  templateUrl: './frm-paciente.html',
})
export class FrmPaciente {
  private readonly dialogRef = inject(MatDialogRef<FrmPaciente, PacienteInput>);
  private readonly data = inject<{ paciente?: PacienteModel; soloLectura?: boolean }>(MAT_DIALOG_DATA);
  protected readonly paciente = this.data.paciente;
  protected readonly soloLectura = this.data.soloLectura ?? false;
  protected readonly esNuevo = this.paciente === undefined;
  protected readonly titulo = this.soloLectura
    ? 'Detalle del paciente'
    : this.esNuevo ? 'Nuevo paciente' : 'Modificar paciente';

  private readonly modelo = signal({
    cedula: this.paciente?.cedula ?? '',
    nombre_completo: this.paciente?.nombre_completo ?? '',
    fecha_nacimiento: this.paciente?.fecha_nacimiento.slice(0, 10) ?? '',
    telefono: this.paciente?.telefono ?? '',
    username: '',
    password: '',
  });

  protected readonly frm = form(this.modelo, (s) => {
    required(s.cedula, { message: 'La cédula es obligatoria' });
    matchesPattern(s.cedula, /^(?:[1-9][0-9]{8}|5[0-9]{11})$/, '9 dígitos, o DIMEX de 12 que inicia con 5');
    required(s.nombre_completo, { message: 'El nombre es obligatorio' });
    matchesPattern(s.nombre_completo,
      /^(?=.{11,150}$)[A-Za-zÑñÁÉÍÓÚáéíóú]{2,}(?: [A-Za-zÑñÁÉÍÓÚáéíóú]{2,}){1,3}$/,
      'De 2 a 4 palabras, solo letras, mínimo 11 caracteres');
    required(s.fecha_nacimiento, { message: 'La fecha es obligatoria' });
    validate(s.fecha_nacimiento, ({ value }) =>
      value() > new Date().toLocaleDateString('en-CA')
        ? { kind: 'futura', message: 'La fecha no puede ser futura' }
        : null);
    matchesPattern(s.telefono, /^[2-9][0-9]{3}-[0-9]{4}$/, 'Formato 8888-8888', true);
    if (this.esNuevo) {
      required(s.username, { message: 'El usuario es obligatorio' });
      matchesPattern(s.username, /^[a-z0-9]{8,16}$/, 'De 8 a 16 minúsculas o números');
      required(s.password, { message: 'La contraseña es obligatoria' });
      matchesPattern(s.password, /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[#$@*])[\s\S]{8,16}$/,
        '8 a 16, con mayúscula, minúscula, número y símbolo (#$@*)');
    }
  }, {
    submission: {
      action: async () => {
        const { username, password, ...datos } = this.modelo();
        this.dialogRef.close(this.esNuevo ? { ...datos, username, password } : datos);
      }
    }
  });
}