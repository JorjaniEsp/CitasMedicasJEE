import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { AdminInput, AdminModel } from '../models/admin-model';
import { environment } from '../../../environments/environment';

const API = `${environment.servidor}/administradores`;

interface RespuestaAdmins {
    data: AdminModel[];
    pagination: { offset: number; limit: number; total: number };
    }

    @Injectable({ providedIn: 'root' })
    export class AdminService {
    private readonly http = inject(HttpClient);
    private readonly nombre = signal<{ nombre: string } | null>(null);
    private readonly pagina = signal({ offset: 0, limit: 5 });

    readonly admins = httpResource<RespuestaAdmins>(() => {
        const params = this.nombre();
        const { offset, limit } = this.pagina();
        return params === null ? undefined : { url: `${API}/filter/${offset}/${limit}`, params };
    });

    filtrar(nombre: string): void {
        this.pagina.update((p) => ({ ...p, offset: 0 }));
        this.nombre.set({ nombre });
    }

    paginar(offset: number, limit: number): void {
        this.pagina.set({ offset, limit });
    }

    guardar(datos: AdminInput, id?: number) {
        return id === undefined ? this.http.post(API, datos) : this.http.put(`${API}/${id}`, datos);
    }

    eliminar(id: number) {
        return this.http.delete(`${API}/${id}`);
    }
}
