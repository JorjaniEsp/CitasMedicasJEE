export interface CitaModel {
  id: number;
  paciente_id: number;
  paciente_nombre: string;
  medico_id: number;
  medico_nombre: string;
  fecha_hora: string;
  estado: 'Programada' | 'Completada' | 'Cancelada';
  motivo: string | null;
}

export interface OpcionPersona {
    id: number;
    nombre_completo: string;
}

export type FiltroCitas = {
    estado: string;
    medico_id: string;
    paciente_id: string;
    fecha_desde: string;
    fecha_hasta: string;
};

export interface CitaInput {
    paciente_id: number;
    medico_id: number;
    fecha_hora: string;
    motivo: string | null;
}