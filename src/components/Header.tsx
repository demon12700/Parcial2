import type { Rocket } from "../types/RocketsType.ts";

interface HeaderProps {
  totalCount: number;
  favoritesCount: number;
  missionsCount?: number;
  rockets: Rocket[];
  onRestoreFleet?: () => void;
}

export function Header({
  totalCount,
  favoritesCount,
  missionsCount = 0,
  rockets,
  onRestoreFleet,
}: HeaderProps) {
  const totalUnits = rockets.length;
  const availableUnits = rockets.filter((r) => r.state === "Activo").length;
  const onMissionUnits = rockets.filter((r) => r.state === "En misión").length;

  const availablePayloadKg = rockets
    .filter((r) => r.state === "Activo" && r.leo_capacity !== null)
    .reduce((acc, r) => acc + (r.leo_capacity ?? 0), 0);

  const unitsWithLaunches = rockets.filter(
    (r) =>
      r.total_launch_count !== null &&
      r.total_launch_count > 0 &&
      r.successful_launch_count !== null
  );

  const avgSuccessRate =
    unitsWithLaunches.length > 0
      ? (unitsWithLaunches.reduce((acc, r) => {
          const total = r.total_launch_count ?? 1;
          const ok = r.successful_launch_count ?? 0;
          return acc + (ok / total) * 100;
        }, 0) / unitsWithLaunches.length)
      : null;

  return (
    <header className="header header-with-telemetry">
      <div className="header-top">
        <div>
          <h1>Orbital Catalog</h1>
          <p>
            Mostrando {totalCount} lanzadores | Favoritos: {favoritesCount} | Misiones
            asignadas: {missionsCount}
          </p>
        </div>

        {onRestoreFleet && (
          <button
            type="button"
            className="header-btn no-print"
            onClick={onRestoreFleet}
          >
            Restaurar estado inicial de flota
          </button>
        )}
      </div>

      <div className="header-telemetry" aria-label="Resumen de telemetría de flota">
        <div className="telemetry-pill">
          <span className="telemetry-label">Total de unidades</span>
          <strong className="telemetry-value">{totalUnits}</strong>
        </div>

        <div className="telemetry-pill">
          <span className="telemetry-label">Disponibles / En misión</span>
          <strong className="telemetry-value">
            {availableUnits} / {onMissionUnits}
          </strong>
        </div>

        <div className="telemetry-pill">
          <span className="telemetry-label">Capacidad disponible (LEO)</span>
          <strong className="telemetry-value">
            {availablePayloadKg.toLocaleString()} kg
          </strong>
        </div>

        <div className="telemetry-pill">
          <span className="telemetry-label">Tasa promedio de éxito</span>
          <strong className="telemetry-value">
            {avgSuccessRate !== null ? `${avgSuccessRate.toFixed(1)}%` : "N/D"}
          </strong>
        </div>
      </div>
    </header>
  );
}