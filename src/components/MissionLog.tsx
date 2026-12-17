import type { MissionAssignment } from "../types/MissionType.ts";

interface MissionLogProps {
  activeMissions: MissionAssignment[];
  completedMissions: MissionAssignment[];
  onCompleteMission: (rocketId: number) => void;
}

export function MissionLog({
  activeMissions,
  completedMissions,
  onCompleteMission,
}: MissionLogProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <section className="mission-log" aria-label="Bitácora de Misiones">
      <div className="mission-log-header">
        <div>
          <h2>Bitácora de Misiones</h2>
          <p>
            Activas: {activeMissions.length} | Finalizadas: {completedMissions.length}
          </p>
        </div>
        <button type="button" className="header-btn no-print" onClick={handlePrint}>
          Imprimir Parte de Misión / PDF
        </button>
      </div>

      {activeMissions.length === 0 && completedMissions.length === 0 ? (
        <p className="empty-state">
          No hay misiones registradas todavía. Seleccioná un lanzador para asignar una misión.
        </p>
      ) : (
        <div className="mission-log-list">
          {activeMissions.map((m) => (
            <article key={m.id} className="mission-log-item is-active">
              <div>
                <h3>{m.missionName}</h3>
                <p>
                  <strong>Vehículo:</strong> {m.rocketName} | <strong>Estado:</strong> En misión
                </p>
                <p>
                  <strong>Destino:</strong> {m.orbitalDestination} |{" "}
                  <strong>Carga:</strong> {m.payloadKg.toLocaleString()} kg |{" "}
                  <strong>Despegue:</strong> {m.launchDate}
                </p>
              </div>
              <button
                type="button"
                className="no-print"
                onClick={() => onCompleteMission(m.rocketId)}
              >
                Finalizar misión
              </button>
            </article>
          ))}

          {completedMissions.map((m) => (
            <article key={m.id} className="mission-log-item is-completed">
              <div>
                <h3>{m.missionName}</h3>
                <p>
                  <strong>Vehículo:</strong> {m.rocketName} | <strong>Estado:</strong> Finalizada
                </p>
                <p>
                  <strong>Destino:</strong> {m.orbitalDestination} |{" "}
                  <strong>Carga:</strong> {m.payloadKg.toLocaleString()} kg |{" "}
                  <strong>Despegue:</strong> {m.launchDate}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default MissionLog;