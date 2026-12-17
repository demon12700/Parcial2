interface HeaderProps {
  totalCount: number;
  favoritesCount: number;
  missionsCount?: number;
  onRestoreFleet?: () => void;
}

export function Header({
  totalCount,
  favoritesCount,
  missionsCount = 0,
  onRestoreFleet,
}: HeaderProps) {
  return (
    <header className="header">
      <div>
        <h1>Orbital Catalog</h1>
        <p>
          Showing {totalCount} vessels | Favorites: {favoritesCount} | Misiones asignadas:{" "}
          {missionsCount}
        </p>
      </div>

      {onRestoreFleet && (
        <button
          type="button"
          className="header-btn"
          onClick={onRestoreFleet}
        >
          Restaurar estado inicial de flota
        </button>
      )}
    </header>
  );
}