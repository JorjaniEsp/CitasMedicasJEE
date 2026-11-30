export interface PacienteModel {
    id: number;
    cedula: string;
    nombre_completo: string;
    fecha_nacimiento: string;
    telefono: string | null;
}

export interface PacienteInput {
    cedula: string;
    nombre_completo: string;
    fecha_nacimiento: string;
    telefono: string;
    username?: string;
    password?: string;
}