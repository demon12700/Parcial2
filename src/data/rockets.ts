import type { Rocket } from "../types/RocketsType.ts";

const URL = "https://ll.thespacedevs.com/2.2.0/config/launcher/?limit=15";

export async function fetchRockets(): Promise<Rocket[]> {
  const res = await fetch(URL);
  if (!res.ok) throw new Error(`Error ${res.status}`);

  const data = await res.json();

  return (data.results ?? []).map((item: Record<string, unknown>): Rocket => {
    const rawMfg = item.manufacturer;
    const manufacturer =
      typeof rawMfg === "string"
        ? rawMfg
        : typeof rawMfg === "object" && rawMfg !== null && "name" in rawMfg
          ? String((rawMfg as { name?: unknown }).name ?? "")
          : null;

    const name = String(item.name ?? "Sin nombre");

    return {
      id: Number(item.id),
      name,
      manufacturer: manufacturer || null,
      family: String(item.family ?? ""),
      full_name: String(item.full_name ?? name),
      variant: String(item.variant ?? ""),
      reusable: Boolean(item.reusable),
      image_url: String(item.image_url ?? ""),
      info_url: String(item.info_url ?? ""),
      wiki_url: String(item.wiki_url ?? ""),
    };
  });
}