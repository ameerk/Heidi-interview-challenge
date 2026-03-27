import { useEffect, useState } from "react";
import type { TranscriptSegment } from "../types";

const BASE_URL = "https://heidi-interview.free.beeceptor.com/api/recordings";

export function useTranscription(recordingId: string) {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSegments([]);

    async function fetchTranscription() {
      try {
        const res = await fetch(`${BASE_URL}/${recordingId}/transcription`);
        if (!res.ok) throw new Error(`Failed to fetch (${res.status})`);
        const data: TranscriptSegment[] = await res.json();
        if (!cancelled) setSegments(data);
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchTranscription();
    return () => {
      cancelled = true;
    };
  }, [recordingId]);

  return { segments, loading, error };
}
