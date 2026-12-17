export interface Rocket {
    id: number;
    name: string;
    full_name: string;
    manufacturer: string | null;
    family: string;
    variant: string;
    active: boolean | null;
    reusable: boolean;
    leo_capacity: number | null;
    total_launch_count: number | null;
    successful_launch_count: number | null;
    description: string;
    image_url: string;
    info_url: string;
    wiki_url: string;
  }