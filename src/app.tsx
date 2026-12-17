import { useEffect, useMemo, useRef, useState } from "react";
import type { Rocket, RocketState } from "./types/RocketsType.ts";
import type { Launch } from "./types/launchesType.ts";
import { fetchRockets } from "./data/rockets.ts";
import { fetchLaunches } from "./data/Launches.ts";
import { Header } from "./components/Header.tsx";
import { FilterPanel } from "./components/FilterPanel.tsx";
import { VesselCard } from "./components/NaveCard.tsx";
import { LaunchList } from "./components/LaunchList.tsx";

export function App() {
  const [rockets, setRockets] = useState<Rocket[]>([]);
  const [launches, setLaunches] = useState<Launch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFamily, setSelectedFamily] = useState("All");
  const [selectedState, setSelectedState] = useState<RocketState | "All">("All");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);

  const rocketsSectionRef = useRef<HTMLElement | null>(null);
  const [launchesMaxHeight, setLaunchesMaxHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    Promise.all([fetchRockets(), fetchLaunches()])
      .then(([rocketsData, launchesData]) => {
        setRockets(rocketsData);
        setLaunches(launchesData);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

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
      />
      <FilterPanel
        filters={{ searchQuery, selectedFamily, selectedState, onlyFavorites }}
        families={families}
        onSearchChange={setSearchQuery}
        onFamilyChange={setSelectedFamily}
        onStateChange={setSelectedState}
        onToggleFavorites={() => setOnlyFavorites((prev) => !prev)}
        onResetFilters={resetFilters}
      />

      <div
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
    </div>
  );
}

export default App;