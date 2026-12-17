import type { Launch } from "../types/launchesType.ts";
import { LaunchCard } from "./LaunchCard.tsx";

interface LaunchListProps {
  launches: Launch[];
}

export function LaunchList({ launches }: LaunchListProps) {
  if (launches.length === 0) {
    return (
      <p className="empty-state">
        No hay lanzamientos disponibles para mostrar.
      </p>
    );
  }

  return (
    <main className="vessel-grid">
      {launches.map((launch) => (
        <LaunchCard key={launch.id} launch={launch} />
      ))}
    </main>
  );
}