// Real orbital propagation with satellite.js (SGP4) from CelesTrak TLEs.
import * as sat from "satellite.js";

export interface TrackedSat {
  noradId: number;
  name: string;
  tle1: string;
  tle2: string;
  category: "iss" | "starlink" | "science" | "weather" | "nav";
}

export interface SatState {
  noradId: number;
  name: string;
  lat: number;
  lng: number;
  altKm: number;
  speedKms: number;
  category: TrackedSat["category"];
}

const FEATURED: { name: string; category: TrackedSat["category"] }[] = [
  { name: "ISS (ZARYA)", category: "iss" },
  { name: "HST", category: "science" },
  { name: "NOAA 19", category: "weather" },
  { name: "NOAA 20", category: "weather" },
  { name: "GOES 16", category: "weather" },
  { name: "TERRA", category: "science" },
  { name: "AQUA", category: "science" },
  { name: "LANDSAT 8", category: "science" },
  { name: "LANDSAT 9", category: "science" },
];

const TLE_URLS = [
  "https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=tle",
  "https://celestrak.org/NORAD/elements/gp.php?GROUP=science&FORMAT=tle",
  "https://celestrak.org/NORAD/elements/gp.php?GROUP=weather&FORMAT=tle",
  "https://celestrak.org/NORAD/elements/gp.php?GROUP=gps-ops&FORMAT=tle",
];

let cache: TrackedSat[] | null = null;
let cacheAt = 0;
const TTL = 6 * 60 * 60 * 1000; // 6h

async function fetchTLE(url: string): Promise<TrackedSat[]> {
  const res = await fetch(url);
  const txt = await res.text();
  const lines = txt.split(/\r?\n/).filter(Boolean);
  const out: TrackedSat[] = [];
  for (let i = 0; i < lines.length - 2; i += 3) {
    const name = lines[i].trim();
    const tle1 = lines[i + 1];
    const tle2 = lines[i + 2];
    if (!tle1?.startsWith("1 ") || !tle2?.startsWith("2 ")) continue;
    const norad = parseInt(tle1.slice(2, 7), 10);
    let category: TrackedSat["category"] = "science";
    if (/GPS|NAVSTAR/i.test(name)) category = "nav";
    else if (/NOAA|GOES|METOP/i.test(name)) category = "weather";
    else if (/ISS/i.test(name)) category = "iss";
    else if (/STARLINK/i.test(name)) category = "starlink";
    out.push({ noradId: norad, name, tle1, tle2, category });
  }
  return out;
}

export async function loadSatellites(): Promise<TrackedSat[]> {
  if (cache && Date.now() - cacheAt < TTL) return cache;
  try {
    const groups = await Promise.all(TLE_URLS.map((u) => fetchTLE(u).catch(() => [])));
    const all = groups.flat();
    // Prioritize featured, cap total.
    const featured = FEATURED.map((f) => all.find((s) => s.name.toUpperCase().includes(f.name.toUpperCase().split(" ")[0]))).filter(Boolean) as TrackedSat[];
    const rest = all.filter((s) => !featured.includes(s)).slice(0, 40);
    cache = [...featured, ...rest];
    cacheAt = Date.now();
    return cache;
  } catch {
    return cache ?? [];
  }
}

export function propagate(t: TrackedSat, when = new Date()): SatState | null {
  try {
    const rec = sat.twoline2satrec(t.tle1, t.tle2);
    const pv = sat.propagate(rec, when);
    if (!pv || typeof pv.position === "boolean" || !pv.position) return null;
    const gmst = sat.gstime(when);
    const geo = sat.eciToGeodetic(pv.position, gmst);
    const speed =
      typeof pv.velocity === "object" && pv.velocity
        ? Math.sqrt(pv.velocity.x ** 2 + pv.velocity.y ** 2 + pv.velocity.z ** 2)
        : 0;
    return {
      noradId: t.noradId,
      name: t.name,
      lat: (geo.latitude * 180) / Math.PI,
      lng: (geo.longitude * 180) / Math.PI,
      altKm: geo.height,
      speedKms: speed,
      category: t.category,
    };
  } catch {
    return null;
  }
}

// Return ground track polyline for `minutes` ahead, sampled every `stepSec`.
export function orbitTrack(t: TrackedSat, minutes = 90, stepSec = 30): [number, number][] {
  const rec = sat.twoline2satrec(t.tle1, t.tle2);
  const out: [number, number][] = [];
  const start = Date.now();
  for (let s = 0; s <= minutes * 60; s += stepSec) {
    const when = new Date(start + s * 1000);
    try {
      const pv = sat.propagate(rec, when);
      if (!pv || typeof pv.position === "boolean" || !pv.position) continue;
      const gmst = sat.gstime(when);
      const geo = sat.eciToGeodetic(pv.position, gmst);
      out.push([(geo.longitude * 180) / Math.PI, (geo.latitude * 180) / Math.PI]);
    } catch {
      /* skip */
    }
  }
  return out;
}
