// OSRM public demo — no token. Please rate-limit in production.
import type { LngLat } from "./geo";
import { haversine } from "./geo";

export type RouteMode = "driving" | "cycling" | "walking";

const PROFILE: Record<RouteMode, string> = {
  driving: "car",
  cycling: "bike",
  walking: "foot",
};

export interface RouteStep {
  distance: number;
  duration: number;
  instruction: string;
  name?: string;
}

export interface LineStringGeometry {
  type: "LineString";
  coordinates: [number, number][];
}

export interface OSRMRoute {
  geometry: LineStringGeometry;
  distance: number; // meters
  duration: number; // seconds
  steps: RouteStep[];
  safetyScore: number; // 0..1, higher = safer
}

const BASE = "https://router.project-osrm.org/route/v1";

export async function getRoutes(
  from: LngLat,
  to: LngLat,
  mode: RouteMode = "driving"
): Promise<OSRMRoute[]> {
  const p = PROFILE[mode];
  const url = `${BASE}/${p}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson&steps=true&alternatives=true`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`OSRM ${res.status}`);
  const data = await res.json();
  if (data.code !== "Ok") throw new Error(data.message ?? data.code);
  return (data.routes ?? []).map((r: any) => ({
    geometry: r.geometry,
    distance: r.distance,
    duration: r.duration,
    steps: (r.legs ?? []).flatMap((leg: any) =>
      (leg.steps ?? []).map((s: any) => ({
        distance: s.distance,
        duration: s.duration,
        instruction: instructionFor(s),
        name: s.name,
      }))
    ),
    safetyScore: 1,
  }));
}

function instructionFor(step: any): string {
  const m = step.maneuver ?? {};
  const type = m.type ?? "continue";
  const mod = m.modifier ? ` ${m.modifier}` : "";
  const name = step.name ? ` on ${step.name}` : "";
  return `${cap(type)}${mod}${name}`.trim();
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ");

/** Score alternatives by how far they stay from hazard points (higher = safer). */
export function pickSafestRoute(
  routes: OSRMRoute[],
  hazards: LngLat[]
): OSRMRoute {
  if (routes.length === 0) throw new Error("no routes");
  if (hazards.length === 0) return routes[0];
  const scored = routes.map((r) => {
    let minD = Infinity;
    for (const [lng, lat] of r.geometry.coordinates) {
      for (const h of hazards) {
        const d = haversine({ lng, lat }, h);
        if (d < minD) minD = d;
      }
    }
    return { ...r, safetyScore: Math.min(1, minD / 50_000) }; // 50km cap
  });
  scored.sort((a, b) => b.safetyScore - a.safetyScore);
  return scored[0];
}

export function formatDuration(s: number): string {
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h} h ${m % 60} min`;
}
