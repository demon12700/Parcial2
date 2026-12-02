export type RocketState = "Activo" | "Inactivo"

export interface Rocket {
    id: number,
    manufacturer: string
    name: string,
    status: RocketState
}