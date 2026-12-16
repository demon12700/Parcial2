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
        Familia: {vessel.family} | Variante: {vessel.variant || "Estándar"}
      </p>
      <p>Reutilizable: {vessel.reusable ? "Sí" : "No"}</p>
      {onToggleFavorite && (
        <button type="button" onClick={() => onToggleFavorite(vessel.id)}>
          {isFavorite ? "Quitar Favorito" : "Agregar Favorito"}
        </button>
      )}
    </article>
  );
}