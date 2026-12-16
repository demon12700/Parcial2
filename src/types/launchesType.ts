export interface Launch {
    id: string;
    name: string;
    status_name: string;
    net: string;
    provider: string | null;
    rocket_name: string;
    mission_name: string | null;
    pad_name: string | null;
    image_url: string;
    webcast_live: boolean;
  }