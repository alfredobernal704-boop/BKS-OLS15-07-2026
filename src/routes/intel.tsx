import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Map as MLMap } from "maplibre-gl";
import {
  Search,
  Layers,
  Locate,
  Plus,
  Minus,
  Ruler,
  Compass,
  Camera,
  Globe2,
  Box,
  Route as RouteIcon,
  X,
} from "lucide-react";
import { IntelMap } from "@/components/intel/IntelMap";
import { useLiveEvents } from "@/lib/bk/hooks";
import { useBK, TIMELINE_STEPS } from "@/lib/bk/store";
import { useGeolocation } from "@/lib/bk/location";
import type { LngLat } from "@/lib/bk/geo";
import {
  pathLength,
  sphericalArea,
  formatDistance,
  formatArea,
  formatBearing,
  bearing,
} from "@/lib/bk/geo";
import { getRoutes, pickSafestRoute, formatDuration, type OSRMRoute, type RouteMode } from "@/lib/bk/routing";

export const Route = createFileRoute("/intel")({
  head: () => ({
    meta: [
      { title: "Intel Panel — BASTION-KERN™" },
      {
        name: "description",
        content: "Real-time global overview. Track earthquakes, storms, wildfires and satellites on a live 3D globe with tactical 2D zoom, geodesic measurement and OSRM safe routing.",
      },
      { property: "og:title", content: "Intel Panel — BASTION-KERN™" },
      { property: "og:description", content: "Live global situational awareness on one interactive surface." },
    ],
  }),
  component: IntelPage,
});

function IntelPage() {
  const [projection, setProjection] = useState<"globe" | "mercator">("globe");
  const { data = [] } = useLiveEvents();
  const { timelineStep, setTimeline } = useBK();
  const { pos, request: requestPos, pending: posPending } = useGeolocation(false);
  const [measureActive, setMeasureActive] = useState(false);
  const [measurePoints, setMeasurePoints] = useState<LngLat[]>([]);
  const [route, setRoute] = useState<OSRMRoute | null>(null);
  const [routeOpen, setRouteOpen] = useState(false);
  const mapRef = useRef<MLMap | null>(null);

  const onMapReady = useCallback((m: MLMap) => { mapRef.current = m; }, []);

  // Listen for command-palette actions
  useEffect(() => {
    const onMeasure = () => setMeasureActive((v) => !v);
    const onRoute = () => setRouteOpen(true);
    window.addEventListener("bk:measure-toggle", onMeasure);
    window.addEventListener("bk:route-open", onRoute);
    return () => {
      window.removeEventListener("bk:measure-toggle", onMeasure);
      window.removeEventListener("bk:route-open", onRoute);
    };
  }, []);

  const flyToUser = () => {
    if (!pos) { requestPos(); return; }
    mapRef.current?.flyTo({ center: [pos.lng, pos.lat], zoom: 10, essential: true });
  };
  const zoomIn = () => mapRef.current?.zoomIn();
  const zoomOut = () => mapRef.current?.zoomOut();

  return (
    <div className="fixed inset-0 top-0">
      {/* Full-bleed map */}
      <div className="absolute inset-0 pb-[110px]">
        <ClientOnly fallback={<div className="w-full h-full bg-[#05080f]" />}>
          <IntelMap
            mode={projection}
            measureActive={measureActive}
            onMeasurePoints={setMeasurePoints}
            route={route}
            userLocation={pos ? { lng: pos.lng, lat: pos.lat, accuracy: pos.accuracy } : null}
            onMapReady={onMapReady}
          />
        </ClientOnly>
      </div>

      {/* Top overlay */}
      <div className="absolute inset-x-0 top-0 pt-[max(env(safe-area-inset-top),0.75rem)] px-4 pointer-events-none">
        <div className="mx-auto max-w-md flex items-start justify-between gap-2">
          <div className="glass-strong rounded-2xl px-3.5 py-2.5 pointer-events-auto">
            <div className="text-[10px] uppercase tracking-[0.22em] text-white/55">
              Intel Panel
            </div>
            <div className="text-[15px] font-semibold leading-tight">
              Real-time Global Overview
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] text-white/60">
              <span className="w-1.5 h-1.5 rounded-full bg-bk-green pulse-dot" />
              {data.length} live events
            </div>
          </div>
          <div className="flex flex-col gap-2 pointer-events-auto">
            <button
              onClick={() => setProjection(projection === "globe" ? "mercator" : "globe")}
              className="w-11 h-11 rounded-full glass grid place-items-center text-bk-gold"
              aria-label="Toggle projection"
            >
              {projection === "globe" ? <Globe2 className="w-5 h-5" /> : <Box className="w-5 h-5" />}
            </button>
            <button className="w-11 h-11 rounded-full glass grid place-items-center text-white/80" aria-label="Layers">
              <Layers className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Left rail */}
      <div className="absolute left-3 top-1/2 -translate-y-[65%] pointer-events-auto">
        <div className="glass-strong rounded-2xl p-1.5 flex flex-col gap-1">
          <RailBtn Icon={Globe2} label="All" />
          <RailBtn Icon={Compass} label="Nav" />
          <RailBtn
            Icon={Locate}
            label="GPS"
            active={!!pos}
            onClick={flyToUser}
            pending={posPending}
          />
          <RailBtn
            Icon={Ruler}
            label="Measure"
            active={measureActive}
            onClick={() => setMeasureActive((v) => !v)}
          />
          <RailBtn
            Icon={RouteIcon}
            label="Route"
            active={routeOpen || !!route}
            onClick={() => setRouteOpen(true)}
          />
          <RailBtn Icon={Camera} label="Capture" />
        </div>
      </div>

      {/* Right rail: zoom */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-auto">
        <div className="glass-strong rounded-2xl p-1 flex flex-col">
          <button onClick={zoomIn} className="w-10 h-10 grid place-items-center hover:bg-white/8 rounded-lg" aria-label="Zoom in">
            <Plus className="w-5 h-5" />
          </button>
          <div className="h-px bg-white/10 mx-2" />
          <button onClick={zoomOut} className="w-10 h-10 grid place-items-center hover:bg-white/8 rounded-lg" aria-label="Zoom out">
            <Minus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="absolute inset-x-0 top-[112px] px-4 pointer-events-none">
        <div className="mx-auto max-w-md pointer-events-auto">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("bk:cmd-open"))}
            className="w-full glass rounded-full h-11 px-4 flex items-center gap-2 text-white/60 text-[13px]"
          >
            <Search className="w-4 h-4" />
            <span>Search event, city, coordinates, satellite…</span>
            <kbd className="ml-auto text-[10.5px] px-1.5 py-0.5 rounded bg-white/10 text-white/60">⌘K</kbd>
          </button>
        </div>
      </div>

      {/* Measure overlay */}
      {measureActive && (
        <div className="absolute inset-x-0 top-[168px] px-4 pointer-events-none">
          <div className="mx-auto max-w-md pointer-events-auto glass-strong rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-bk-cyan" />
                <div className="text-[12px] uppercase tracking-widest text-bk-cyan">Geodesic measurement</div>
              </div>
              <button onClick={() => { setMeasureActive(false); setMeasurePoints([]); }} className="p-1 text-white/60"><X className="w-4 h-4" /></button>
            </div>
            <MeasureReadout points={measurePoints} />
            <div className="text-[11px] text-white/45">
              Tap on the map to add vertices. Distance uses Haversine; area uses spherical L'Huilier formula.
            </div>
          </div>
        </div>
      )}

      {/* Route panel */}
      {routeOpen && (
        <RoutePanel
          onClose={() => setRouteOpen(false)}
          onRoute={setRoute}
          currentRoute={route}
          userPos={pos}
          hazards={data
            .filter((e) => e.severity === "critical" || e.severity === "high")
            .filter((e) => isFinite(e.lng) && isFinite(e.lat))
            .map((e) => ({ lng: e.lng, lat: e.lat }))}
        />
      )}

      {/* Timeline */}
      <div className="absolute inset-x-0 bottom-[calc(110px+var(--sheet-min,110px))] pointer-events-none">
        <div className="mx-auto max-w-md px-4">
          <div className="glass rounded-full px-2 py-1.5 flex items-center gap-1 pointer-events-auto overflow-x-auto no-scrollbar">
            {TIMELINE_STEPS.map((s, i) => (
              <button
                key={s}
                onClick={() => setTimeline(i)}
                className={`shrink-0 px-2.5 py-1 rounded-full text-[11.5px] ${
                  timelineStep === i
                    ? "bg-bk-gold text-black"
                    : "text-white/65 hover:text-white"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function RailBtn({
  Icon,
  label,
  active,
  onClick,
  pending,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  active?: boolean;
  onClick?: () => void;
  pending?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`w-10 h-10 rounded-xl grid place-items-center relative ${
        active
          ? "bg-bk-gold/20 border border-bk-gold/50 text-bk-gold"
          : "text-white/75 hover:bg-white/8"
      }`}
    >
      <Icon className="w-4.5 h-4.5" />
      {pending && (
        <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-bk-gold pulse-dot" />
      )}
    </button>
  );
}

function MeasureReadout({ points }: { points: LngLat[] }) {
  const distance = pathLength(points);
  const area = points.length >= 3 ? sphericalArea(points) : 0;
  const b =
    points.length >= 2
      ? bearing(points[points.length - 2], points[points.length - 1])
      : 0;
  return (
    <div className="grid grid-cols-3 gap-2 text-center">
      <Stat label="Distance" value={formatDistance(distance)} />
      <Stat label="Bearing" value={points.length >= 2 ? formatBearing(b) : "—"} />
      <Stat label="Area" value={area > 0 ? formatArea(area) : "—"} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/6 py-2">
      <div className="text-[10.5px] uppercase tracking-widest text-white/50">{label}</div>
      <div className="text-[13.5px] font-semibold tabular-nums mt-0.5">{value}</div>
    </div>
  );
}

function RoutePanel({
  onClose,
  onRoute,
  currentRoute,
  userPos,
  hazards,
}: {
  onClose: () => void;
  onRoute: (r: OSRMRoute | null) => void;
  currentRoute: OSRMRoute | null;
  userPos: { lat: number; lng: number } | null;
  hazards: LngLat[];
}) {
  const [mode, setMode] = useState<RouteMode>("driving");
  const [fromText, setFromText] = useState<string>(userPos ? "My location" : "");
  const [toText, setToText] = useState<string>("Guadalajara, Mexico");
  const [busy, setBusy] = useState(false);
  const [safeMode, setSafeMode] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const geocode = async (q: string): Promise<LngLat | null> => {
    if (userPos && q.trim().toLowerCase() === "my location") return { lng: userPos.lng, lat: userPos.lat };
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, { headers: { "Accept-Language": "en" } });
    const arr = await res.json();
    if (!arr?.[0]) return null;
    return { lng: Number(arr[0].lon), lat: Number(arr[0].lat) };
  };

  const plot = async () => {
    setError(null);
    setBusy(true);
    try {
      const a = await geocode(fromText);
      const b = await geocode(toText);
      if (!a || !b) throw new Error("Could not geocode addresses");
      const routes = await getRoutes(a, b, mode);
      const chosen = safeMode ? pickSafestRoute(routes, hazards) : routes[0];
      onRoute(chosen);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Route failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="absolute inset-x-0 top-[168px] px-4 pointer-events-none z-20">
      <div className="mx-auto max-w-md pointer-events-auto glass-strong rounded-2xl p-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RouteIcon className="w-4 h-4 text-bk-gold" />
            <div className="text-[12px] uppercase tracking-widest text-bk-gold">Safe route</div>
          </div>
          <button onClick={onClose} className="p-1 text-white/60"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-2">
          <input
            value={fromText}
            onChange={(e) => setFromText(e.target.value)}
            placeholder="From (address or 'My location')"
            className="w-full h-10 rounded-xl bg-white/6 border border-white/12 px-3 text-[13px] outline-none"
          />
          <input
            value={toText}
            onChange={(e) => setToText(e.target.value)}
            placeholder="To (address, city, coordinates)"
            className="w-full h-10 rounded-xl bg-white/6 border border-white/12 px-3 text-[13px] outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          {(["driving", "cycling", "walking"] as RouteMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 h-9 rounded-full text-[12px] ${
                mode === m ? "bg-bk-gold text-black font-semibold" : "bg-white/6 text-white/70"
              }`}
            >
              {m[0].toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-[12px] text-white/75">
          <input type="checkbox" checked={safeMode} onChange={(e) => setSafeMode(e.target.checked)} className="accent-[var(--bk-gold)]" />
          Safe-route mode (avoid critical events)
        </label>
        {error && <div className="text-[12px] text-bk-red">{error}</div>}
        <div className="flex items-center gap-2">
          <button
            onClick={plot}
            disabled={busy}
            className="flex-1 h-10 rounded-full bg-bk-gold text-black text-[13px] font-semibold disabled:opacity-60"
          >
            {busy ? "Plotting…" : "Plot route"}
          </button>
          {currentRoute && (
            <button
              onClick={() => onRoute(null)}
              className="h-10 px-4 rounded-full border border-white/15 text-[13px]"
            >
              Clear
            </button>
          )}
        </div>
        {currentRoute && (
          <div className="rounded-xl bg-white/6 p-3 grid grid-cols-3 gap-2 text-center">
            <Stat label="Distance" value={formatDistance(currentRoute.distance)} />
            <Stat label="Time" value={formatDuration(currentRoute.duration)} />
            <Stat label="Safety" value={`${Math.round(currentRoute.safetyScore * 100)}%`} />
          </div>
        )}
      </div>
    </div>
  );
}
