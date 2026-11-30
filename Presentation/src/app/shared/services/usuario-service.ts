import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { environment } from '../../../environments/environment';
import { FrmResetPassword } from '../../components/forms/frm-reset-password/frm-reset-password';
import { DialogoService } from './dialogo-service';

const API = `${environment.servidor}/usuarios`;

export interface CambioPassword {
    password_actual: string;
    password_nueva: string;
    password_confirmacion: string;
}

@Injectable({ providedIn: 'root' })
export class UsuarioService {
    private readonly http = inject(HttpClient);
    private readonly dialog = inject(MatDialog);
    private readonly dialogos = inject(DialogoService);

    cambiarPassword(datos: CambioPassword) {
        return this.http.patch(`${API}/password`, datos);
    }

    // Lo usan los catálogos de médicos, pacientes y administradores
    resetearPassword(usuarioId: number, nombre: string): void {
        this.dialog.open(FrmResetPassword, { width: '30rem', data: { nombre }, disableClose: true })
        .afterClosed().subscribe((password_temporal?: string) => {
            if (password_temporal) {
            this.dialogos.ejecutar(
                this.http.patch(`${API}/reset-password/${usuarioId}`, { password_temporal }),
                'Contraseña restablecida', () => {});
            }
        });
    }
}