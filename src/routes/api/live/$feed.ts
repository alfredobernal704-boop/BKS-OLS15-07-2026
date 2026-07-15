import { createFileRoute } from "@tanstack/react-router";
import type { LiveEvent, Severity } from "@/lib/bk/types";

// Small in-memory cache per worker instance
const cache = new Map<string, { at: number; data: unknown }>();
const TTL: Record<string, number> = {
  usgs: 60_000,
  eonet: 5 * 60_000,
  gdacs: 5 * 60_000,
  celestrak: 60 * 60_000,
  gdelt: 5 * 60_000,
  weather: 15 * 60_000,
};

function magToSeverity(m: number): Severity {
  if (m >= 6.5) return "critical";
  if (m >= 5.5) return "high";
  if (m >= 4.5) return "medium";
  if (m >= 3) return "low";
  return "info";
}

function continentFromCoords(lat: number, lng: number): string {
  // Rough bounding boxes, good enough for labels
  if (lat > 15 && lng > -170 && lng < -50) return "North America";
  if (lat <= 15 && lat > -60 && lng > -85 && lng < -30) return "South America";
  if (lat > 35 && lng >= -10 && lng < 60) return "Europe";
  if (lat > -35 && lng >= -20 && lng < 55 && lat <= 35) return "Africa";
  if (lat > 5 && lng >= 60 && lng < 150) return "Asia";
  if (lat <= 5 && lng >= 110 && lng < 180) return "Oceania";
  if (lat < -60) return "Antarctica";
  return "Ocean";
}

async function fetchJSON(url: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    headers: { "User-Agent": "BASTION-KERN/1.0", ...(init?.headers ?? {}) },
  });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res.json();
}

async function loadUSGS(): Promise<LiveEvent[]> {
  const data = await fetchJSON(
    "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"
  );
  return (data.features ?? []).slice(0, 200).map((f: any) => {
    const [lng, lat, depth] = f.geometry.coordinates;
    const mag = f.properties.mag ?? 0;
    return {
      id: `usgs-${f.id}`,
      kind: "earthquake" as const,
      title: `M${mag.toFixed(1)} Earthquake`,
      summary: f.properties.place,
      severity: magToSeverity(mag),
      lng,
      lat,
      place: f.properties.place,
      continent: continentFromCoords(lat, lng),
      source: "USGS",
      verified: true,
      time: new Date(f.properties.time).toISOString(),
      extra: { depth, mag },
    } satisfies LiveEvent;
  });
}

async function loadEONET(): Promise<LiveEvent[]> {
  const data = await fetchJSON(
    "https://eonet.gsfc.nasa.gov/api/v3/events?days=7&status=open&limit=100"
  );
  const kindMap: Record<string, LiveEvent["kind"]> = {
    wildfires: "wildfire",
    severeStorms: "storm",
    volcanoes: "volcano",
    floods: "flood",
    seaLakeIce: "weather",
    drought: "weather",
    dustHaze: "weather",
    earthquakes: "earthquake",
    manmade: "news",
    snow: "weather",
    tempExtremes: "weather",
    waterColor: "weather",
    landslides: "flood",
  };
  const sevMap: Record<string, Severity> = {
    wildfire: "high",
    storm: "high",
    volcano: "critical",
    flood: "high",
    weather: "medium",
    earthquake: "high",
    news: "low",
  };
  const out: LiveEvent[] = [];
  for (const e of data.events ?? []) {
    const geom = e.geometry?.[e.geometry.length - 1];
    if (!geom) continue;
    const [lng, lat] = geom.coordinates;
    if (typeof lng !== "number" || typeof lat !== "number") continue;
    const cat = e.categories?.[0]?.id ?? "manmade";
    const kind = kindMap[cat] ?? "news";
    out.push({
      id: `eonet-${e.id}`,
      kind,
      title: e.title,
      summary: e.description ?? undefined,
      severity: sevMap[kind] ?? "medium",
      lng,
      lat,
      continent: continentFromCoords(lat, lng),
      source: e.sources?.[0]?.id ?? "NASA EONET",
      verified: true,
      time: geom.date,
    });
  }
  return out;
}

async function loadGDELT(): Promise<LiveEvent[]> {
  try {
    const data = await fetchJSON(
      "https://api.gdeltproject.org/api/v2/doc/doc?query=(disaster%20OR%20emergency%20OR%20crisis)&mode=artlist&format=json&maxrecords=25&sort=DateDesc"
    );
    return (data.articles ?? []).slice(0, 25).map((a: any, i: number) => ({
      id: `gdelt-${i}-${a.url ?? Math.random()}`,
      kind: "news" as const,
      title: a.title ?? "News",
      summary: a.seendate,
      severity: "low" as const,
      lng: 0,
      lat: 0,
      country: a.sourcecountry,
      source: a.domain ?? "GDELT",
      verified: false,
      time: a.seendate
        ? new Date(
            a.seendate.replace(
              /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/,
              "$1-$2-$3T$4:$5:$6Z"
            )
          ).toISOString()
        : new Date().toISOString(),
      extra: { url: a.url, image: a.socialimage },
    }));
  } catch {
    return [];
  }
}

async function loadCelestrak(): Promise<LiveEvent[]> {
  try {
    const data = await fetchJSON(
      "https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=json"
    );
    // Just return a manageable slice with placeholder lng/lat 0 (real orbit calc client-side)
    return (data as any[]).slice(0, 50).map((s, i) => ({
      id: `sat-${s.NORAD_CAT_ID ?? i}`,
      kind: "satellite" as const,
      title: s.OBJECT_NAME,
      severity: "info" as const,
      lng: 0,
      lat: 0,
      source: "CelesTrak",
      verified: true,
      time: s.EPOCH ?? new Date().toISOString(),
      extra: {
        noradId: s.NORAD_CAT_ID,
        inclination: s.INCLINATION,
        meanMotion: s.MEAN_MOTION,
      },
    }));
  } catch {
    return [];
  }
}

async function loadWeather(lat: number, lng: number) {
  const [wx, aq] = await Promise.all([
    fetchJSON(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,precipitation,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,uv_index_max&forecast_days=7&timezone=auto`
    ),
    fetchJSON(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=us_aqi,pm2_5,pm10,ozone,uv_index`
    ).catch(() => null),
  ]);
  return { weather: wx, air: aq };
}

async function handle(feed: string, url: URL): Promise<Response> {
  const key = `${feed}?${url.searchParams.toString()}`;
  const ttl = TTL[feed] ?? 60_000;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) {
    return Response.json(hit.data, {
      headers: { "cache-control": `public, max-age=${Math.floor(ttl / 1000)}` },
    });
  }

  let data: unknown;
  try {
    switch (feed) {
      case "usgs":
        data = await loadUSGS();
        break;
      case "eonet":
        data = await loadEONET();
        break;
      case "gdelt":
        data = await loadGDELT();
        break;
      case "celestrak":
        data = await loadCelestrak();
        break;
      case "weather": {
        const lat = Number(url.searchParams.get("lat") ?? "19.4326");
        const lng = Number(url.searchParams.get("lng") ?? "-99.1332");
        data = await loadWeather(lat, lng);
        break;
      }
      case "all": {
        const [usgs, eonet] = await Promise.all([loadUSGS(), loadEONET()]);
        data = [...usgs, ...eonet];
        break;
      }
      default:
        return new Response("Unknown feed", { status: 404 });
    }
    cache.set(key, { at: Date.now(), data });
    return Response.json(data, {
      headers: { "cache-control": `public, max-age=${Math.floor(ttl / 1000)}` },
    });
  } catch (e) {
    const err = e instanceof Error ? e.message : String(e);
    return Response.json({ error: err, data: [] }, { status: 200 });
  }
}

export const Route = createFileRoute("/api/live/$feed")({
  server: {
    handlers: {
      GET: async ({ request, params }) =>
        handle(params.feed, new URL(request.url)),
    },
  },
});
