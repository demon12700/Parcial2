export type RocketState = "Activo" | "Inactivo" | "En misión";

export interface Rocket {
  id: number;
  name: string;
  full_name: string;
  manufacturer: string | null;
  family: string;
  variant: string;
  active: boolean | null;
  state: RocketState;
  reusable: boolean;
  leo_capacity: number | null;
  total_launch_count: number | null;
  successful_launch_count: number | null;
  description: string;
  image_url: string;
  info_url: string;
  wiki_url: string;
}