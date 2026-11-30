import { inject, Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { DialogoGeneral } from '../../components/forms/dialogo-general/dialogo-general';

@Injectable({ providedIn: 'root' })
export class DialogoService {
    private readonly dialog = inject(MatDialog);

    avisar(icono: string, texto: string): void {
        this.dialog.open(DialogoGeneral, { data: { icono, texto, textoAceptar: 'Aceptar' } });
    }

    confirmar(texto: string, textoAceptar: string, accion: () => void): void {
        this.dialog.open(DialogoGeneral, {
        data: { icono: 'warning', texto, textoAceptar, textoCancelar: 'Volver' }
        }).afterClosed().subscribe((confirmado) => {
        if (confirmado === true) {
            accion();
        }
        });
    }

    ejecutar(peticion: Observable<unknown>, mensaje: string, alTerminar: () => void): void {
        peticion.subscribe({
        next: () => {
            alTerminar();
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
}