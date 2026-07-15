import { useEffect, useState } from "react";

export interface GeoPos {
  lat: number;
  lng: number;
  accuracy: number;
  ts: number;
}

const KEY = "bk_last_pos_v1";

function loadCached(): GeoPos | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GeoPos;
  } catch {
    return null;
  }
}

function saveCached(p: GeoPos) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {}
}

export function useGeolocation(auto = true) {
  const [pos, setPos] = useState<GeoPos | null>(() => loadCached());
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const request = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Geolocation not available");
      return;
    }
    setPending(true);
    navigator.geolocation.getCurrentPosition(
      (r) => {
        const p: GeoPos = {
          lat: r.coords.latitude,
          lng: r.coords.longitude,
          accuracy: r.coords.accuracy,
          ts: Date.now(),
        };
        setPos(p);
        saveCached(p);
        setPending(false);
      },
      (e) => {
        setError(e.message);
        setPending(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 }
    );
  };

  useEffect(() => {
    if (auto && !pos) request();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { pos, error, pending, request };
}
