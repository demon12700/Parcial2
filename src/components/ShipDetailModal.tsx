import { useEffect, useState, type FormEvent } from "react";
import type { Rocket } from "../types/RocketsType.ts";
import type { MissionAssignment, NewMissionInput } from "../types/MissionType.ts";

interface ShipDetailModalProps {
  vessel: Rocket | null;
  assignedMission?: MissionAssignment;
  onClose: () => void;
  onAssignMission: (rocketId: number, mission: NewMissionInput) => string | null;
}

export function ShipDetailModal({
  vessel,
  assignedMission,
  onClose,
  onAssignMission,
}: ShipDetailModalProps) {
  const [missionName, setMissionName] = useState("");
  const [orbitalDestination, setOrbitalDestination] = useState("");
  const [payloadKg, setPayloadKg] = useState("");
  const [launchDate, setLaunchDate] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!vessel) return;
    setMissionName("");
    setOrbitalDestination("");
    setPayloadKg("");
    setLaunchDate("");
    setFormError(null);
  }, [vessel]);

  useEffect(() => {
    if (!vessel) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [vessel, onClose]);

  if (!vessel) return null;

  const isActive = vessel.state === "Activo";
  const maxPayload = vessel.leo_capacity;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (!isActive) {
      setFormError(
        `No se puede asignar misión: el lanzador está "${vessel.state}" (debe estar "Activo").`
      );
      return;
    }

    const trimmedName = missionName.trim();
    const trimmedDest = orbitalDestination.trim();
    const parsedPayload = Number(payloadKg);

    if (!trimmedName) {
      setFormError("Ingresá un nombre para la misión.");
      return;
    }
    if (!trimmedDest) {
      setFormError("Ingresá el destino orbital.");
      return;
    }
    if (!Number.isFinite(parsedPayload) || parsedPayload <= 0) {
      setFormError("Ingresá una carga útil válida mayor a 0 kg.");
      return;
    }
    if (maxPayload === null || maxPayload <= 0) {
      setFormError(
        "Este lanzador no tiene capacidad máxima LEO registrada en la API para validar la carga."
      );
      return;
    }
    if (parsedPayload > maxPayload) {
      setFormError(
        `La carga útil (${parsedPayload.toLocaleString()} kg) supera la capacidad máxima LEO del vehículo (${maxPayload.toLocaleString()} kg).`
      );
      return;
    }
    if (!launchDate) {
      setFormError("Seleccioná una fecha de despegue.");
      return;
    }

    const errorMsg = onAssignMission(vessel.id, {
      missionName: trimmedName,
      orbitalDestination: trimmedDest,
      payloadKg: parsedPayload,
      launchDate,
    });

    if (errorMsg) {
      setFormError(errorMsg);
      return;
    }

    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ship-modal-title"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(2, 6, 23, 0.78)",
        display: "grid",
        placeItems: "center",
        padding: "1rem",
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "560px",
          maxHeight: "90vh",
          overflowY: "auto",
          background: "var(--bg-panel)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "12px",
          padding: "1.5rem",
          color: "var(--text-main)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
          <div>
            <h2 id="ship-modal-title" style={{ margin: 0 }}>
              {vessel.full_name}
            </h2>
            <p style={{ margin: "0.25rem 0 0", color: "var(--text-muted)" }}>
              Fabricante: {vessel.manufacturer ?? "Desconocido"} · Estado:{" "}
              <strong>{vessel.state}</strong>
            </p>
          </div>
          <button type="button" onClick={onClose}>
            Cerrar
          </button>
        </div>

        {vessel.image_url && (
          <img
            src={vessel.image_url}
            alt={vessel.name}
            style={{
              width: "100%",
              height: "180px",
              objectFit: "cover",
              borderRadius: "8px",
              marginTop: "1rem",
            }}
          />
        )}

        <div style={{ marginTop: "1rem", fontSize: "0.92rem", color: "var(--text-muted)" }}>
          <p style={{ margin: "0.25rem 0" }}>
            <strong>Capacidad LEO máxima:</strong>{" "}
            {maxPayload !== null ? `${maxPayload.toLocaleString()} kg` : "N/D"}
          </p>
          <p style={{ margin: "0.25rem 0" }}>
            <strong>Lanzamientos (exitosos / totales):</strong>{" "}
            {vessel.total_launch_count !== null || vessel.successful_launch_count !== null
              ? `${vessel.successful_launch_count ?? 0} / ${vessel.total_launch_count ?? 0}`
              : "N/D"}
          </p>
          {vessel.description && (
            <p style={{ margin: "0.5rem 0 0" }}>{vessel.description}</p>
          )}
        </div>

        <hr style={{ borderColor: "var(--border-subtle)", margin: "1.25rem 0" }} />

        {assignedMission ? (
          <div
            style={{
              padding: "1rem",
              borderRadius: "8px",
              background: "var(--bg-card)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <h3 style={{ margin: "0 0 0.5rem" }}>Misión asignada</h3>
            <p style={{ margin: "0.2rem 0" }}>
              <strong>Misión:</strong> {assignedMission.missionName}
            </p>
            <p style={{ margin: "0.2rem 0" }}>
              <strong>Destino orbital:</strong> {assignedMission.orbitalDestination}
            </p>
            <p style={{ margin: "0.2rem 0" }}>
              <strong>Carga útil:</strong> {assignedMission.payloadKg.toLocaleString()} kg
            </p>
            <p style={{ margin: "0.2rem 0" }}>
              <strong>Fecha de despegue:</strong> {assignedMission.launchDate}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.85rem" }}>
            <h3 style={{ margin: 0 }}>Asignar a nueva misión</h3>

            {!isActive && (
              <p style={{ margin: 0, color: "#f87171", fontSize: "0.9rem" }}>
                Este vehículo no está disponible para asignar misión porque su estado actual es{" "}
                <strong>{vessel.state}</strong>.
              </p>
            )}

            <label style={{ display: "grid", gap: "0.3rem" }}>
              <span>Nombre de la misión</span>
              <input
                type="text"
                value={missionName}
                onChange={(e) => setMissionName(e.target.value)}
                placeholder="Ej: Artemis Supply IV"
                disabled={!isActive}
              />
            </label>

            <label style={{ display: "grid", gap: "0.3rem" }}>
              <span>Destino orbital</span>
              <input
                type="text"
                value={orbitalDestination}
                onChange={(e) => setOrbitalDestination(e.target.value)}
                placeholder="Ej: LEO / Órbita Lunar"
                disabled={!isActive}
              />
            </label>

            <label style={{ display: "grid", gap: "0.3rem" }}>
              <span>Carga útil (kg)</span>
              <input
                type="number"
                min={1}
                step="any"
                value={payloadKg}
                onChange={(e) => setPayloadKg(e.target.value)}
                placeholder={maxPayload ? `Máx: ${maxPayload} kg` : "Carga en kg"}
                disabled={!isActive}
              />
            </label>

            <label style={{ display: "grid", gap: "0.3rem" }}>
              <span>Fecha de despegue</span>
              <input
                type="date"
                value={launchDate}
                onChange={(e) => setLaunchDate(e.target.value)}
                disabled={!isActive}
              />
            </label>

            {formError && (
              <p style={{ margin: 0, color: "#f87171", fontSize: "0.9rem" }}>
                {formError}
              </p>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem" }}>
              <button type="button" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" disabled={!isActive}>
                Confirmar asignación
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}