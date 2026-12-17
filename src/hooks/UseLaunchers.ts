import { useEffect, useState } from "react";
import type { Rocket } from "../types/RocketsType.ts";
import { fetchRockets } from "../data/rockets.ts";

export function useLaunchers() {
  const [launchers, setLaunchers] = useState<Rocket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetchRockets()
      .then((data) => {
        if (active) {
          setLaunchers(data);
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

  return { launchers, loading, error };
}