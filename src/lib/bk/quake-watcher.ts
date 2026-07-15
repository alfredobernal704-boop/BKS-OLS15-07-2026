// USGS earthquake watcher — polls and notifies subscribers of new significant quakes.
import { playSound } from "./sound";
import { haptic, HAPTICS } from "@/lib/ui/motion";

export interface Quake {
  id: string;
  mag: number;
  place: string;
  time: number;
  lat: number;
  lng: number;
  depth: number;
  url: string;
}

type Listener = (q: Quake, distanceKm?: number) => void;
const listeners = new Set<Listener>();
const seen = new Set<string>();
let started = false;
let userLoc: { lat: number; lng: number } | null = null;
let radiusKm = 500;
let magMin = 4.5;

export function configureQuakeWatcher(opts: {
  userLoc?: { lat: number; lng: number } | null;
  radiusKm?: number;
  magMin?: number;
}) {
  if (opts.userLoc !== undefined) userLoc = opts.userLoc;
  if (opts.radiusKm != null) radiusKm = opts.radiusKm;
  if (opts.magMin != null) magMin = opts.magMin;
}

export function subscribeQuakes(l: Listener) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

async function poll() {
  try {
    const res = await fetch(
      "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_hour.geojson",
      { cache: "no-store" },
    );
    if (!res.ok) return;
    const data = (await res.json()) as {
      features: Array<{
        id: string;
        properties: { mag: number; place: string; time: number; url: string };
        geometry: { coordinates: [number, number, number] };
      }>;
    };
    for (const f of data.features) {
      if (seen.has(f.id)) continue;
      seen.add(f.id);
      const q: Quake = {
        id: f.id,
        mag: f.properties.mag,
        place: f.properties.place,
        time: f.properties.time,
        url: f.properties.url,
        lng: f.geometry.coordinates[0],
        lat: f.geometry.coordinates[1],
        depth: f.geometry.coordinates[2],
      };
      const dist = userLoc ? haversineKm(userLoc, q) : undefined;
      const critical = q.mag >= magMin && (!userLoc || (dist !== undefined && dist <= radiusKm));
      if (critical) {
        playSound("alert");
        haptic(HAPTICS.alert);
      }
      for (const l of listeners) l(q, dist);
    }
  } catch {
    /* offline / rate-limited */
  }
}

export function startQuakeWatcher() {
  if (started || typeof window === "undefined") return;
  started = true;
  // prime "seen" so first poll doesn't spam alerts for existing events
  void (async () => {
    try {
      const res = await fetch(
        "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",
        { cache: "no-store" },
      );
      const data = (await res.json()) as { features: Array<{ id: string }> };
      for (const f of data.features) seen.add(f.id);
    } catch {
      /* ignore */
    }
    setInterval(poll, 60_000);
  })();
}
