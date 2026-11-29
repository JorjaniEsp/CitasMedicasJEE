import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { form, FormField, FormRoot, maxLength, required } from '@angular/forms/signals';
import { CitaInput, CitaModel } from '../../../shared/models/cita-model';
import { CitaService } from '../../../shared/services/cita-service';

@Component({
  imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule,
    FormRoot, FormField],
  selector: 'app-frm-cita',
  styleUrl: './frm-cita.css',
  templateUrl: './frm-cita.html',
})
export class FrmCita {
  private readonly dialogRef = inject(MatDialogRef<FrmCita, CitaInput>);
  private readonly cita = inject<{ cita?: CitaModel }>(MAT_DIALOG_DATA).cita;
  protected readonly srv = inject(CitaService);
  protected readonly titulo = this.cita ? 'Modificar cita' : 'Nueva cita';

  private readonly modelo = signal({
    paciente_id: this.cita?.paciente_id.toString() ?? '',
    medico_id: this.cita?.medico_id.toString() ?? '',
    fecha_hora: this.cita?.fecha_hora.replace(' ', 'T').slice(0, 16) ?? '',
    motivo: this.cita?.motivo ?? '',
  });

  protected readonly frm = form(this.modelo, (s) => {
    required(s.paciente_id, { message: 'Seleccione un paciente' });
    required(s.medico_id, { message: 'Seleccione un médico' });
    required(s.fecha_hora, { message: 'Indique la fecha y hora' });
    maxLength(s.motivo, 500, { message: 'Máximo 500 caracteres' });
  }, {
    submission: {
      action: async () => {
        const { paciente_id, medico_id, fecha_hora, motivo } = this.modelo();
        this.dialogRef.close({
          paciente_id: Number(paciente_id),
          medico_id: Number(medico_id),
          fecha_hora: `${fecha_hora.replace('T', ' ')}:00`,
          motivo: motivo.trim() || null,
        });
      }
    }
  });
}