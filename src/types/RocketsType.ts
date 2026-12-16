export type RocketState = "Activo" | "Inactivo" | "En Mision"

export interface Rocket {
    id: number
    name: string
    manufacturer: string | null
    family: string
    full_name: string
    variant: string
    reusable: boolean
    image_url: string
    info_url: string
    wiki_url: string
}