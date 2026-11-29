import { Injectable, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { CitaModel, FiltroCitas, OpcionPersona } from '../models/cita-model';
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
}
