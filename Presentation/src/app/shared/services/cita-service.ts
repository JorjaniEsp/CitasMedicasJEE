import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { CitaInput, CitaModel, FiltroCitas, OpcionPersona } from '../models/cita-model';
import { environment } from '../../../environments/environment';

const _SERVIDOR = environment.servidor;

interface RespuestaCitas {
    data: CitaModel[];
    pagination?: { offset: number; limit: number; total: number };
}

@Injectable({ providedIn: 'root' })
export class CitaService {
    private readonly parametros = signal<FiltroCitas | null>(null);
    private readonly pagina = signal({ offset: 0, limit: 5 });
    private readonly propias = signal<object | null>(null);
    private readonly listas = signal<object | null>(null);

    private readonly http = inject(HttpClient);

    guardar(datos: CitaInput, id?: number) {
        return id === undefined
        ? this.http.post(`${_SERVIDOR}/citas`, datos)
        : this.http.put(`${_SERVIDOR}/citas/${id}`, datos);
    }

    completar(id: number) {
        return this.http.patch(`${_SERVIDOR}/citas/estado/${id}`, { estado: 'Completada' });
    }

    eliminar(id: number) {
        return this.http.delete(`${_SERVIDOR}/citas/${id}`);
    }

    readonly citas = httpResource<RespuestaCitas>(() => {
        const parametros = this.parametros();
        const { offset, limit } = this.pagina();
        return parametros === null
        ? undefined
        : { url: `${_SERVIDOR}/citas/filter/${offset}/${limit}`, params: parametros };
    });

    readonly misCitas = httpResource<RespuestaCitas>(() =>
        this.propias() === null ? undefined : { url: `${_SERVIDOR}/citas/mis-citas` },
    );

    readonly medicos = httpResource<{ data: OpcionPersona[] }>(() =>
        this.listas() === null ? undefined : { url: `${_SERVIDOR}/medicos` },
    );

    readonly pacientes = httpResource<{ data: OpcionPersona[] }>(() =>
        this.listas() === null ? undefined : { url: `${_SERVIDOR}/pacientes` },
    );

    filtrar(parametros: FiltroCitas): void {
        this.pagina.update((p) => ({ ...p, offset: 0 }));
        this.parametros.set({ ...parametros });
    }

    paginar(offset: number, limit: number): void {
        this.pagina.set({ offset, limit });
    }

    cargarMisCitas(): void {
        this.propias.set({});
    }

    cargarListas(): void {
        this.listas.set({});
    }

    cancelar(id: number) {
        return this.http.patch(`${_SERVIDOR}/citas/cancel/${id}`, {});
    }
}
