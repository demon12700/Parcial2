import { useEffect, useMemo, useRef, useState } from "react";
import type { RocketState } from "./types/RocketsType.ts";
import { useLaunchers } from "./hooks/useLaunchers.ts";
import { useUpcomingLaunches } from "./hooks/useUpcomingLaunches.ts";
import { useMissions } from "./hooks/useMissions.ts";
import { Header } from "./components/Header.tsx";
import { FilterPanel } from "./components/FilterPanel.tsx";
import { VesselCard } from "./components/NaveCard.tsx";
import { LaunchList } from "./components/LaunchList.tsx";
import { MissionLog } from "./components/MissionLog.tsx";
import { ShipDetailModal } from "./components/ShipDetailModal.tsx";

export function App() {
  const {
    launchers,
    loading: loadingLaunchers,
    error: launchersError,
  } = useLaunchers();

  const {
    launches,
    loading: loadingLaunches,
    error: launchesError,
  } = useUpcomingLaunches();

  const {
    rockets,
    missionsByRocketId,
    activeMissions,
    completedMissions,
    assignMission,
    completeMission,
    restoreInitialFleet,
  } = useMissions(launchers);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFamily, setSelectedFamily] = useState("All");
  const [selectedState, setSelectedState] = useState<RocketState | "All">("All");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [selectedVesselId, setSelectedVesselId] = useState<number | null>(null);

  const rocketsSectionRef = useRef<HTMLElement | null>(null);
  const [launchesMaxHeight, setLaunchesMaxHeight] = useState<number | undefined>(
    undefined
  );

  const loading = loadingLaunchers || loadingLaunches;
  const error = launchersError ?? launchesError;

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
  }, [
    rockets,
    searchQuery,
    selectedFamily,
    selectedState,
    onlyFavorites,
    favoriteIds,
  ]);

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

  if (loading) {
    return <p className="empty-state">Cargando flota y lanzamientos...</p>;
  }

  if (error) {
    return <p className="empty-state">Error: {error}</p>;
  }

  return (
    <div className="app-container">
      <Header
        totalCount={filteredRockets.length}
        favoritesCount={favoriteIds.length}
        missionsCount={activeMissions.length}
        rockets={rockets}
        onRestoreFleet={restoreInitialFleet}
      />

      <div className="no-print">
        <FilterPanel
          filters={{
            searchQuery,
            selectedFamily,
            selectedState,
            onlyFavorites,
          }}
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
        activeMissions={activeMissions}
        completedMissions={completedMissions}
        onCompleteMission={completeMission}
      />

      <ShipDetailModal
        vessel={selectedVessel}
        assignedMission={
          selectedVessel ? missionsByRocketId[selectedVessel.id] : undefined
        }
        onClose={() => setSelectedVesselId(null)}
        onAssignMission={assignMission}
      />
    </div>
  );
}

export default App;