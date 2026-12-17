import { useEffect, useMemo, useState } from "react";
import type { Rocket } from "../types/RocketsType.ts";
import type { MissionAssignment, NewMissionInput } from "../types/MissionType.ts";

const MISSIONS_STORAGE_KEY = "aegis_assigned_missions_v1";
const HISTORY_STORAGE_KEY = "aegis_completed_missions_v1";

function useStoredState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Si no se puede guardar, la app sigue funcionando en memoria.
    }
  }, [key, value]);

  return [value, setValue] as const;
}

export function useMissions(baseRockets: Rocket[]) {
  const [missionsByRocketId, setMissionsByRocketId] = useStoredState<
    Record<number, MissionAssignment>
  >(MISSIONS_STORAGE_KEY, {});
  const [completedMissions, setCompletedMissions] = useStoredState<
    MissionAssignment[]
  >(HISTORY_STORAGE_KEY, []);

  const rocketsWithMissionState = useMemo<Rocket[]>(() => {
    return baseRockets.map((rocket) =>
      missionsByRocketId[rocket.id]
        ? { ...rocket, state: "En misión" }
        : rocket
    );
  }, [baseRockets, missionsByRocketId]);

  const activeMissions = Object.values(missionsByRocketId);

  const assignMission = (
    rocketId: number,
    mission: NewMissionInput
  ): string | null => {
    const target = rocketsWithMissionState.find((r) => r.id === rocketId);
    if (!target) return "Vehículo no encontrado.";
    if (target.state !== "Activo") {
      return `El vehículo está "${target.state}" y no puede recibir nuevas misiones.`;
    }
    if (target.leo_capacity === null || target.leo_capacity <= 0) {
      return "El vehículo no tiene capacidad LEO máxima válida.";
    }
    if (mission.payloadKg <= 0 || mission.payloadKg > target.leo_capacity) {
      return `La carga útil debe estar entre 1 kg y ${target.leo_capacity.toLocaleString()} kg.`;
    }

    const newAssignment: MissionAssignment = {
      id: `${rocketId}-${Date.now()}`,
      rocketId,
      rocketName: target.full_name,
      missionName: mission.missionName,
      orbitalDestination: mission.orbitalDestination,
      payloadKg: mission.payloadKg,
      launchDate: mission.launchDate,
      createdAt: new Date().toISOString(),
    };

    setMissionsByRocketId((prev) => ({
      ...prev,
      [rocketId]: newAssignment,
    }));

    return null;
  };

  const completeMission = (rocketId: number) => {
    const current = missionsByRocketId[rocketId];
    if (!current) return;

    setCompletedMissions((prev) => [current, ...prev]);
    setMissionsByRocketId((prev) => {
      const next = { ...prev };
      delete next[rocketId];
      return next;
    });
  };

  const restoreInitialFleet = () => {
    setMissionsByRocketId({});
    setCompletedMissions([]);
  };

  return {
    rockets: rocketsWithMissionState,
    missionsByRocketId,
    activeMissions,
    completedMissions,
    assignMission,
    completeMission,
    restoreInitialFleet,
  };
}