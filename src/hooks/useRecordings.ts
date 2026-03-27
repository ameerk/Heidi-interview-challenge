import { useEffect, useState } from "react";
import type { Recording } from "../types";

const API_URL =
  "https://heidi-interview.free.beeceptor.com/api/recordings";

export function useRecordings() {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchRecordings() {
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error(`Failed to fetch (${res.status})`);
        const data: Recording[] = await res.json();
        if (!cancelled) setRecordings(data);
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchRecordings();
    return () => {
      cancelled = true;
    };
  }, []);

  return { recordings, loading, error };
}
