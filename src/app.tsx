import { useEffect, useMemo, useRef, useState } from "react";
import type { Rocket } from "./types/RocketsType.ts";
import type { Launch } from "./types/LaunchesType.ts";
import type { NaveCategoria } from "./types/naves.ts";
import { fetchRockets } from "./data/rockets.ts";
import { fetchLaunches } from "./data/launches.ts";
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
  const [selectedCategory, setSelectedCategory] = useState<NaveCategoria | "All">("All");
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

  const filteredRockets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return rockets.filter((rocket) => {
      const matchesSearch =
        !query ||
        rocket.full_name.toLowerCase().includes(query) ||
        rocket.name.toLowerCase().includes(query) ||
        (rocket.manufacturer ?? "").toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "All" ||
        (selectedCategory === "Scout" && rocket.reusable) ||
        (selectedCategory === "Carga" && !rocket.reusable) ||
        rocket.family.toLowerCase().includes(selectedCategory.toLowerCase());

      const matchesFavorite = !onlyFavorites || favoriteIds.includes(rocket.id);

      return matchesSearch && matchesCategory && matchesFavorite;
    });
  }, [rockets, searchQuery, selectedCategory, onlyFavorites, favoriteIds]);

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
    setSelectedCategory("All");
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
        filters={{ searchQuery, selectedCategory, onlyFavorites }}
        onSearchChange={setSearchQuery}
        onCategoryChange={setSelectedCategory}
        onToggleFavorites={() => setOnlyFavorites((prev) => !prev)}
        onResetFilters={resetFilters}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 3fr) minmax(280px, 1fr)",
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