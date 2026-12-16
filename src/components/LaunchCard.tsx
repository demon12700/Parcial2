import type { Launch } from "../types/launchesType.ts";

interface LaunchCardProps {
  launch: Launch;
}

export function LaunchCard({ launch }: LaunchCardProps) {
  const formattedDate = launch.net
    ? new Date(launch.net).toLocaleString()
    : "Fecha por confirmar";

  return (
    <article className="vessel-card">
      {launch.image_url && (
        <img
          src={launch.image_url}
          alt={launch.name}
          style={{
            width: "100%",
            height: "150px",
            objectFit: "cover",
            borderRadius: "8px",
          }}
        />
      )}
      <h3>{launch.name}</h3>
      <p>Estado: {launch.status_name}</p>
      <p>Cohete: {launch.rocket_name}</p>
      <p>Proveedor: {launch.provider ?? "Desconocido"}</p>
      <p>Misión: {launch.mission_name ?? "No especificada"}</p>
      <p>Rampa: {launch.pad_name ?? "N/D"}</p>
      <p>Ventana (NET): {formattedDate}</p>
      {launch.webcast_live && <p>Transmisión en vivo: Sí</p>}
    </article>
  );
}