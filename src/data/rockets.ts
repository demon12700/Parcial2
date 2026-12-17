import type { Rocket, RocketState } from "../types/RocketsType.ts";

const URL = "https://ll.thespacedevs.com/2.2.0/config/launcher/?limit=15&mode=detailed";
const CACHE_KEY = "aegis_launchers_cache_v4";

function toNullableNumber(val: unknown): number | null {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string" && val.trim() !== "") {
    const parsed = Number(val);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function toNullableBoolean(val: unknown): boolean | null {
  if (typeof val === "boolean") return val;
  return null;
}

export async function fetchRockets(): Promise<Rocket[]> {
  const cached = sessionStorage.getItem(CACHE_KEY);
  if (cached) {
    return JSON.parse(cached) as Rocket[];
  }

  const res = await fetch(URL);
  if (!res.ok) {
    if (res.status === 429) {
      throw new Error("Límite de peticiones alcanzado (429). Esperá un momento y recargá.");
    }
    throw new Error(`Error ${res.status}`);
  }

  const data = await res.json();

  const mapped: Rocket[] = (data.results ?? []).map((item: Record<string, unknown>): Rocket => {
    const rawMfg = item.manufacturer;
    const manufacturer =
      typeof rawMfg === "string"
        ? rawMfg
        : typeof rawMfg === "object" && rawMfg !== null && "name" in rawMfg
          ? String((rawMfg as { name?: unknown }).name ?? "")
          : null;

    const name = String(item.name ?? "Sin nombre");
    const active = toNullableBoolean(item.active);
    const state: RocketState = active === true ? "Activo" : "Inactivo";

    return {
      id: Number(item.id),
      name,
      full_name: String(item.full_name ?? name),
      manufacturer: manufacturer || null,
      family: String(item.family ?? ""),
      variant: String(item.variant ?? ""),
      active,
      state,
      reusable: Boolean(item.reusable),
      leo_capacity: toNullableNumber(item.leo_capacity),
      total_launch_count: toNullableNumber(item.total_launch_count),
      successful_launch_count: toNullableNumber(item.successful_launches),
      description: String(item.description ?? ""),
      image_url: String(item.image_url ?? ""),
      info_url: String(item.info_url ?? ""),
      wiki_url: String(item.wiki_url ?? ""),
    };
  });

  if (mapped.length > 0) {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(mapped));
  }

  return mapped;
}