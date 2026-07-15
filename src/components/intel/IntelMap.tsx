import { useEffect, useRef, useState } from "react";
import maplibregl, { Map as MLMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useLiveEvents } from "@/lib/bk/hooks";
import type { LiveEvent } from "@/lib/bk/types";
import type { LngLat } from "@/lib/bk/geo";
import type { OSRMRoute } from "@/lib/bk/routing";

const SEVERITY_COLOR: Record<string, string> = {
  critical: "#ff4d4d",
  high: "#ff7a3d",
  medium: "#f6b93b",
  low: "#20d97a",
  info: "#22d3ee",
};

interface Props {
  mode?: "globe" | "mercator";
  center?: [number, number];
  zoom?: number;
  onMarkerClick?: (e: LiveEvent) => void;
  interactive?: boolean;
  compact?: boolean;
  // Measurement
  measureActive?: boolean;
  onMeasurePoints?: (points: LngLat[]) => void;
  // Route
  route?: OSRMRoute | null;
  // User location
  userLocation?: { lng: number; lat: number; accuracy?: number } | null;
  // Zoom controls
  onMapReady?: (map: MLMap) => void;
}

export function IntelMap({
  mode = "globe",
  center = [0, 20],
  zoom = 1.4,
  onMarkerClick,
  interactive = true,
  compact = false,
  measureActive = false,
  onMeasurePoints,
  route = null,
  userLocation = null,
  onMapReady,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const { data = [] } = useLiveEvents();
  const [ready, setReady] = useState(false);
  const [measurePoints, setMeasurePoints] = useState<LngLat[]>([]);

  // Init once
  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: ref.current,
      style: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
      center,
      zoom,
      attributionControl: false,
      interactive,
      pitchWithRotate: false,
      dragRotate: false,
    });
    const anyMap = map as any;
    map.on("load", () => {
      if (mode === "globe" && typeof anyMap.setProjection === "function") {
        try { anyMap.setProjection({ type: "globe" }); } catch {}
      }
      if (typeof anyMap.setSky === "function") {
        try {
          anyMap.setSky({
            "sky-color": "#0b1424",
            "horizon-color": "#1e4fa3",
            "fog-color": "#0b1424",
            "sky-horizon-blend": 0.7,
            "fog-ground-blend": 0.55,
          });
        } catch {}
      }
      // Tint land / water with brand colors
      try {
        map.getStyle().layers?.forEach((layer: any) => {
          if (layer.id.includes("water")) {
            map.setPaintProperty(layer.id, "fill-color", "#08172e");
          }
          if (layer.id.includes("land") || layer.id === "background") {
            try { map.setPaintProperty(layer.id, "background-color", "#0d1b30"); } catch {}
          }
        });
      } catch {}
      // Route source
      map.addSource("bk-route", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: "bk-route-line-shadow",
        type: "line",
        source: "bk-route",
        paint: { "line-color": "#000", "line-width": 8, "line-opacity": 0.35, "line-blur": 4 },
      });
      map.addLayer({
        id: "bk-route-line",
        type: "line",
        source: "bk-route",
        paint: { "line-color": "#d4a62a", "line-width": 4 },
      });
      // Measure source
      map.addSource("bk-measure", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: "bk-measure-line",
        type: "line",
        source: "bk-measure",
        paint: { "line-color": "#22d3ee", "line-width": 2, "line-dasharray": [2, 2] },
      });
      map.addLayer({
        id: "bk-measure-points",
        type: "circle",
        source: "bk-measure",
        filter: ["==", "$type", "Point"],
        paint: {
          "circle-radius": 5,
          "circle-color": "#22d3ee",
          "circle-stroke-color": "#fff",
          "circle-stroke-width": 2,
        },
      });
      setReady(true);
      onMapReady?.(map);
    });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle projection toggle after init
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const anyMap = map as any;
    if (typeof anyMap.setProjection === "function") {
      try { anyMap.setProjection({ type: mode }); } catch {}
    }
  }, [mode, ready]);

  // Markers
  const markersRef = useRef<maplibregl.Marker[]>([]);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    for (const e of data) {
      if (!isFinite(e.lng) || !isFinite(e.lat) || (e.lng === 0 && e.lat === 0)) continue;
      const el = document.createElement("div");
      const color = SEVERITY_COLOR[e.severity] ?? "#22d3ee";
      const size = e.severity === "critical" ? 16 : e.severity === "high" ? 13 : 10;
      el.style.cssText = `
        width:${size}px;height:${size}px;border-radius:50%;
        background:${color};
        box-shadow:0 0 0 4px ${color}22, 0 0 16px ${color}88;
        cursor:pointer;
      `;
      el.className = e.severity === "critical" || e.severity === "high" ? "pulse-dot" : "";
      el.onclick = () => onMarkerClick?.(e);
      const m = new maplibregl.Marker({ element: el })
        .setLngLat([e.lng, e.lat])
        .addTo(map);
      markersRef.current.push(m);
    }
  }, [data, ready, onMarkerClick]);

  // User location marker
  const locMarker = useRef<maplibregl.Marker | null>(null);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    locMarker.current?.remove();
    locMarker.current = null;
    if (!userLocation) return;
    const el = document.createElement("div");
    el.style.cssText = `
      position:relative;width:18px;height:18px;border-radius:50%;
      background:#22d3ee;border:3px solid #fff;
      box-shadow:0 0 0 4px rgba(34,211,238,0.25), 0 0 22px rgba(34,211,238,0.7);
    `;
    el.className = "gps-ping";
    locMarker.current = new maplibregl.Marker({ element: el })
      .setLngLat([userLocation.lng, userLocation.lat])
      .addTo(map);
  }, [userLocation, ready]);

  // Route render + fit
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const src = map.getSource("bk-route") as maplibregl.GeoJSONSource | undefined;
    if (!src) return;
    if (!route) {
      src.setData({ type: "FeatureCollection", features: [] });
      return;
    }
    src.setData({
      type: "FeatureCollection",
      features: [{ type: "Feature", properties: {}, geometry: route.geometry as any }],
    });
    const coords = route.geometry.coordinates;
    if (coords.length >= 2) {
      const bounds = coords.reduce(
        (b, c) => b.extend(c as [number, number]),
        new maplibregl.LngLatBounds(coords[0] as [number, number], coords[0] as [number, number])
      );
      map.fitBounds(bounds, { padding: 60, duration: 800 });
    }
  }, [route, ready]);

  // Measure interaction
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.getCanvas().style.cursor = measureActive ? "crosshair" : "";
    if (!measureActive) {
      setMeasurePoints([]);
      const src = map.getSource("bk-measure") as maplibregl.GeoJSONSource | undefined;
      src?.setData({ type: "FeatureCollection", features: [] });
      onMeasurePoints?.([]);
      return;
    }
    const handler = (e: maplibregl.MapMouseEvent) => {
      setMeasurePoints((prev) => {
        const next = [...prev, { lng: e.lngLat.lng, lat: e.lngLat.lat }];
        const src = map.getSource("bk-measure") as maplibregl.GeoJSONSource | undefined;
        if (src) {
          src.setData({
            type: "FeatureCollection",
            features: [
              ...(next.length >= 2
                ? [{
                    type: "Feature" as const,
                    properties: {},
                    geometry: {
                      type: "LineString" as const,
                      coordinates: next.map((p) => [p.lng, p.lat] as [number, number]),
                    },
                  }]
                : []),
              ...next.map((p) => ({
                type: "Feature" as const,
                properties: {},
                geometry: { type: "Point" as const, coordinates: [p.lng, p.lat] as [number, number] },
              })),
            ],
          });
        }
        onMeasurePoints?.(next);
        return next;
      });
    };
    map.on("click", handler);
    return () => { map.off("click", handler); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measureActive, ready]);

  return (
    <div
      ref={ref}
      className={`relative w-full h-full ${compact ? "rounded-2xl overflow-hidden" : ""}`}
      style={{ background: "#05080f" }}
    />
  );
}
