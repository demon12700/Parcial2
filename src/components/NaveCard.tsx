import type { Rocket } from "../types/RocketsType.ts";

interface VesselCardProps {
  vessel: Rocket;
  isFavorite?: boolean;
  onToggleFavorite?: (id: number) => void;
}

export function VesselCard({
  vessel,
  isFavorite = false,
  onToggleFavorite,
}: VesselCardProps) {
  const statusLabel =
    vessel.active === true
      ? "Activo"
      : vessel.active === false
        ? "Inactivo"
        : "Estado N/D";

  const leoLabel =
    vessel.leo_capacity !== null
      ? `${vessel.leo_capacity.toLocaleString()} kg`
      : "N/D";

  const launchesLabel =
    vessel.total_launch_count !== null || vessel.successful_launch_count !== null
      ? `${vessel.successful_launch_count ?? 0} / ${vessel.total_launch_count ?? 0}`
      : "N/D";

  return (
    <article className="vessel-card">
      {vessel.image_url && (
        <img
          src={vessel.image_url}
          alt={vessel.name}
          style={{
            width: "100%",
            height: "150px",
            objectFit: "cover",
            borderRadius: "8px",
          }}
        />
      )}
      <h3>{vessel.full_name}</h3>
      <p>Fabricante: {vessel.manufacturer ?? "Desconocido"}</p>
      <p>
        Familia: {vessel.family || "N/D"} | Variante: {vessel.variant || "Estándar"}
      </p>
      <p>Estado operativo: {statusLabel}</p>
      <p>Reutilizable: {vessel.reusable ? "Sí" : "No"}</p>
      <p>Capacidad LEO: {leoLabel}</p>
      <p>Lanzamientos exitosos / totales: {launchesLabel}</p>
      {vessel.description && <p>{vessel.description}</p>}
      {onToggleFavorite && (
        <button type="button" onClick={() => onToggleFavorite(vessel.id)}>
          {isFavorite ? "Quitar Favorito" : "Agregar Favorito"}
        </button>
      )}
    </article>
  );
}