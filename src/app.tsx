import { useEffect, useMemo, useRef, useState } from "react";
import type { Rocket, RocketState } from "./types/RocketsType.ts";
import type { Launch } from "./types/launchesType.ts";
import type { MissionAssignment, NewMissionInput } from "./types/MissionType.ts";
import { fetchRockets } from "./data/rockets.ts";
import { fetchLaunches } from "./data/Launches.ts";
import { Header } from "./components/Header.tsx";
import { FilterPanel } from "./components/FilterPanel.tsx";
import { VesselCard } from "./components/NaveCard.tsx";
import { LaunchList } from "./components/LaunchList.tsx";
import { MissionLog } from "./components/MissionLog.tsx";
import { ShipDetailModal } from "./components/ShipDetailModal.tsx";

const MISSIONS_STORAGE_KEY = "aegis_assigned_missions_v1";
const HISTORY_STORAGE_KEY = "aegis_completed_missions_v1";

function loadSavedMissions(): Record<number, MissionAssignment> {
  try {
    const raw = localStorage.getItem(MISSIONS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<number, MissionAssignment>;
  } catch {
    return {};
  }
}

function loadCompletedMissions(): MissionAssignment[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as MissionAssignment[];
  } catch {
    return [];
  }
}

export function App() {
  const [baseRockets, setBaseRockets] = useState<Rocket[]>([]);
  const [missionsByRocketId, setMissionsByRocketId] = useState<Record<number, MissionAssignment>>(
    () => loadSavedMissions()
  );
  const [completedMissions, setCompletedMissions] = useState<MissionAssignment[]>(
    () => loadCompletedMissions()
  );
  const [launches, setLaunches] = useState<Launch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFamily, setSelectedFamily] = useState("All");
  const [selectedState, setSelectedState] = useState<RocketState | "All">("All");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [selectedVesselId, setSelectedVesselId] = useState<number | null>(null);

  const rocketsSectionRef = useRef<HTMLElement | null>(null);
  const [launchesMaxHeight, setLaunchesMaxHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    Promise.all([fetchRockets(), fetchLaunches()])
      .then(([rocketsData, launchesData]) => {
        setBaseRockets(rocketsData);
        setLaunches(launchesData);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(MISSIONS_STORAGE_KEY, JSON.stringify(missionsByRocketId));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [missionsByRocketId]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(completedMissions));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [completedMissions]);

  const rockets = useMemo<Rocket[]>(() => {
    return baseRockets.map((rocket) =>
      missionsByRocketId[rocket.id]
        ? { ...rocket, state: "En misión" }
        : rocket
    );
  }, [baseRockets, missionsByRocketId]);

  const activeMissionsList = useMemo(
    () => Object.values(missionsByRocketId),
    [missionsByRocketId]
  );

  const selectedVessel = useMemo(
    () => rockets.find((r) => r.id === selectedVesselId) ?? null,
    [rockets, selectedVesselId]
  );

  const families = useMemo(() => {
    const unique = new Set(
      rockets
        .map((rocket) => rocket.family.trim())
        .filter((family) => family.length > 0)
    );
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [rockets]);

  const filteredRockets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return rockets.filter((rocket) => {
      const matchesSearch =
        !query ||
        rocket.full_name.toLowerCase().includes(query) ||
        rocket.name.toLowerCase().includes(query) ||
        rocket.family.toLowerCase().includes(query) ||
        (rocket.manufacturer ?? "").toLowerCase().includes(query);

      const matchesFamily =
        selectedFamily === "All" || rocket.family === selectedFamily;

      const matchesState =
        selectedState === "All" || rocket.state === selectedState;

      const matchesFavorite = !onlyFavorites || favoriteIds.includes(rocket.id);

      return matchesSearch && matchesFamily && matchesState && matchesFavorite;
    });
  }, [rockets, searchQuery, selectedFamily, selectedState, onlyFavorites, favoriteIds]);

  useEffect(() => {
    const el = rocketsSectionRef.current;
    if (!el) return;

    const updateHeight = () => {
      setLaunchesMaxHeight(el.getBoundingClientRect().height);
    };

    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);

    return () => observer.disconnect();
  }, [loading, error, filteredRockets.length]);

  const handleAssignMission = (rocketId: number, mission: NewMissionInput): string | null => {
    const target = rockets.find((r) => r.id === rocketId);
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

  const handleCompleteMission = (rocketId: number) => {
    const current = missionsByRocketId[rocketId];
    if (!current) return;

    setCompletedMissions((prev) => [current, ...prev]);
    setMissionsByRocketId((prev) => {
      const next = { ...prev };
      delete next[rocketId];
      return next;
    });
  };

  const handleRestoreInitialFleet = () => {
    setMissionsByRocketId({});
    setCompletedMissions([]);
    try {
      localStorage.removeItem(MISSIONS_STORAGE_KEY);
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignorar errores de almacenamiento
    }
  };

  const toggleFavorite = (id: number) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedFamily("All");
    setSelectedState("All");
    setOnlyFavorites(false);
  };

  if (loading) return <p className="empty-state">Cargando flota y lanzamientos...</p>;
  if (error) return <p className="empty-state">Error: {error}</p>;

  return (
    <div className="app-container">
      <Header
        totalCount={filteredRockets.length}
        favoritesCount={favoriteIds.length}
        missionsCount={activeMissionsList.length}
        rockets={rockets}
        onRestoreFleet={handleRestoreInitialFleet}
      />

      <div className="no-print">
        <FilterPanel
          filters={{ searchQuery, selectedFamily, selectedState, onlyFavorites }}
          families={families}
          onSearchChange={setSearchQuery}
          onFamilyChange={setSelectedFamily}
          onStateChange={setSelectedState}
          onToggleFavorites={() => setOnlyFavorites((prev) => !prev)}
          onResetFilters={resetFilters}
        />
      </div>

      <div
        className="main-layout no-print"
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 3fr) minmax(300px, 1fr)",
          gap: "1.5rem",
          alignItems: "start",
        }}
      >
        <section ref={rocketsSectionRef} aria-label="Rockets">
          <main className="vessel-grid">
            {filteredRockets.map((rocket) => (
              <VesselCard
                key={rocket.id}
                vessel={rocket}
                isFavorite={favoriteIds.includes(rocket.id)}
                onToggleFavorite={toggleFavorite}
                onSelectVessel={(v) => setSelectedVesselId(v.id)}
              />
            ))}
          </main>
        </section>

        <aside aria-label="Upcoming Launches">
          <h2>Upcoming Launches</h2>
          <div
            style={{
              maxHeight: launchesMaxHeight ? `${launchesMaxHeight}px` : "none",
              overflowY: "auto",
              paddingRight: "0.25rem",
            }}
          >
            <LaunchList launches={launches} />
          </div>
        </aside>
      </div>

      <MissionLog
        activeMissions={activeMissionsList}
        completedMissions={completedMissions}
        onCompleteMission={handleCompleteMission}
      />

      <ShipDetailModal
        vessel={selectedVessel}
        assignedMission={
          selectedVessel ? missionsByRocketId[selectedVessel.id] : undefined
        }
        onClose={() => setSelectedVesselId(null)}
        onAssignMission={handleAssignMission}
      />
    </div>
  );
}

export default App;