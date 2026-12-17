import { useEffect, useState } from "react";
import type { Launch } from "../types/launchesType.ts";

interface LaunchCardProps {
  launch: Launch;
}

function formatCountdown(netIso: string, nowMs: number): string {
  if (!netIso) return "T- por confirmar";
  const targetMs = new Date(netIso).getTime();
  if (Number.isNaN(targetMs)) return "T- por confirmar";

  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) return "Ventana alcanzada / En curso";

  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;

  return `T-${days}d ${hours}h`;
}

export function LaunchCard({ launch }: LaunchCardProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60_000);

    return () => window.clearInterval(timer);
  }, []);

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
      <p><strong>Cuenta regresiva:</strong> {formatCountdown(launch.net, nowMs)}</p>
      <p>Estado: {launch.status_name}</p>
      <p>Vehículo: {launch.rocket_name}</p>
      <p>Agencia: {launch.provider ?? "Desconocida"}</p>
      <p>Misión: {launch.mission_name ?? "No especificada"}</p>
      <p>Ventana (NET): {formattedDate}</p>
    </article>
  );
}