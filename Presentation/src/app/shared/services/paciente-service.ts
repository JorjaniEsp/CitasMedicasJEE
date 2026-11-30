import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { PacienteInput, PacienteModel } from '../models/paciente-model';

const API = `${environment.servidor}/pacientes`;

interface RespuestaPacientes {
    data: PacienteModel[];
    pagination: { offset: number; limit: number; total: number };
    }

    @Injectable({ providedIn: 'root' })
    export class PacienteService {
    private readonly http = inject(HttpClient);
    private readonly filtros = signal<{ nombre: string; cedula: string } | null>(null);
    private readonly pagina = signal({ offset: 0, limit: 5 });

    readonly pacientes = httpResource<RespuestaPacientes>(() => {
        const params = this.filtros();
        const { offset, limit } = this.pagina();
        return params === null ? undefined : { url: `${API}/filter/${offset}/${limit}`, params };
    });

    filtrar(nombre: string, cedula: string): void {
        this.pagina.update((p) => ({ ...p, offset: 0 }));
        this.filtros.set({ nombre, cedula });
    }

    paginar(offset: number, limit: number): void {
        this.pagina.set({ offset, limit });
    }

    guardar(datos: PacienteInput, id?: number) {
        return id === undefined ? this.http.post(API, datos) : this.http.put(`${API}/${id}`, datos);
    }

    eliminar(id: number) {
        return this.http.delete(`${API}/${id}`);
    }
}