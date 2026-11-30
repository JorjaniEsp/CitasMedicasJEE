export interface AdminModel {
    id: number;
    usuario_id: number;
    nombre_completo: string;
    username: string;
}

export interface AdminInput {
    nombre_completo: string;
    username: string;
    password?: string;
}