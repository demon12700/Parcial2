import { useEffect, useState } from "react";
import type { Launch } from "../types/launchesType.ts";
import { fetchLaunches } from "../data/Launches.ts";

export function useUpcomingLaunches() {
  const [launches, setLaunches] = useState<Launch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetchLaunches()
      .then((data) => {
        if (active) {
          setLaunches(data);
        }
      })
      .catch((err: Error) => {
        if (active) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return { launches, loading, error };
}