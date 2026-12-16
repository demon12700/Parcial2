import type { Launch } from "../types/launchesType.ts";

const URL = "https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=15";
const CACHE_KEY = "aegis_launches_cache_v1";

function getNameField(val: unknown): string | null {
  if (typeof val === "string") return val || null;
  if (typeof val === "object" && val !== null && "name" in val) {
    const name = (val as { name?: unknown }).name;
    return name ? String(name) : null;
  }
  return null;
}

export async function fetchLaunches(): Promise<Launch[]> {
  const cached = sessionStorage.getItem(CACHE_KEY);
  if (cached) {
    return JSON.parse(cached) as Launch[];
  }

  const res = await fetch(URL);
  if (!res.ok) {
    if (res.status === 429) {
      throw new Error("Límite de peticiones alcanzado (429). Esperá un momento y recargá.");
    }
    throw new Error(`Error ${res.status}`);
  }

  const data = await res.json();

  const mapped: Launch[] = (data.results ?? []).map((item: Record<string, unknown>): Launch => {
    const rocketObj =
      typeof item.rocket === "object" && item.rocket !== null && "configuration" in item.rocket
        ? (item.rocket as { configuration?: unknown }).configuration
        : item.rocket;

    return {
      id: String(item.id ?? ""),
      name: String(item.name ?? "Sin nombre"),
      status_name: getNameField(item.status) ?? "Desconocido",
      net: String(item.net ?? ""),
      provider: getNameField(item.launch_service_provider),
      rocket_name: getNameField(rocketObj) ?? "N/D",
      mission_name: getNameField(item.mission),
      pad_name: getNameField(item.pad),
      image_url: String(item.image ?? ""),
      webcast_live: Boolean(item.webcast_live),
    };
  });

  if (mapped.length > 0) {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(mapped));
  }

  return mapped;
}