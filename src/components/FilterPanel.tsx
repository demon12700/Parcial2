import type { ChangeEvent } from "react";
import type { RocketState } from "../types/RocketsType.ts";

export interface RocketFilterValues {
  searchQuery: string;
  selectedFamily: string;
  selectedState: RocketState | "All";
  onlyFavorites: boolean;
}

interface RocketFilterPanelProps {
  filters: RocketFilterValues;
  families: string[];
  onSearchChange: (value: string) => void;
  onFamilyChange: (family: string) => void;
  onStateChange: (state: RocketState | "All") => void;
  onToggleFavorites: () => void;
  onResetFilters: () => void;
}

const ROCKET_STATES: Array<RocketState | "All"> = [
  "All",
  "Activo",
  "Inactivo",
  "En misión",
];

export function FilterPanel({
  filters,
  families,
  onSearchChange,
  onFamilyChange,
  onStateChange,
  onToggleFavorites,
  onResetFilters,
}: RocketFilterPanelProps) {
  const handleInputChange = (event: ChangeEvent<HTMLInputElement>): void => {
    onSearchChange(event.target.value);
  };

  const handleFamilySelect = (event: ChangeEvent<HTMLSelectElement>): void => {
    onFamilyChange(event.target.value);
  };

  const handleStateSelect = (event: ChangeEvent<HTMLSelectElement>): void => {
    onStateChange(event.target.value as RocketState | "All");
  };

  return (
    <section className="filter-panel">
      <input
        type="text"
        value={filters.searchQuery}
        onChange={handleInputChange}
        placeholder="Buscar por nombre, fabricante o clase..."
      />

      <select
        aria-label="Clase o familia"
        value={filters.selectedFamily}
        onChange={handleFamilySelect}
      >
        <option value="All">Todas las clases</option>
        {families.map((family) => (
          <option key={family} value={family}>
            {family}
          </option>
        ))}
      </select>

      <select
        aria-label="Estado operativo"
        value={filters.selectedState}
        onChange={handleStateSelect}
      >
        {ROCKET_STATES.map((state) => (
          <option key={state} value={state}>
            {state === "All" ? "Todos los estados" : state}
          </option>
        ))}
      </select>

      <button type="button" onClick={onToggleFavorites}>
        {filters.onlyFavorites ? "Todos los lanzadores" : "Solo favoritos"}
      </button>

      <button type="button" onClick={onResetFilters}>
        Limpiar filtros
      </button>
    </section>
  );
}