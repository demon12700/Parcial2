import type { Rocket } from "../types/RocketsType.ts";
import { VesselCard } from "./NaveCard.tsx";

interface VesselListProps {
  vessels: Rocket[];
  favoriteIds: number[];
  onToggleFavorite: (id: number) => void;
}

export function VesselList({
  vessels,
  favoriteIds,
  onToggleFavorite,
}: VesselListProps) {
  if (vessels.length === 0) {
    return (
      <p className="empty-state">
        Ningún lanzador coincide con el filtro asignado.
      </p>
    );
  }

  return (
    <main className="vessel-grid">
      {vessels.map((rocket) => (
        <VesselCard
          key={rocket.id}
          vessel={rocket}
          isFavorite={favoriteIds.includes(rocket.id)}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </main>
  );
}