import { useQuery } from "@tanstack/react-query";
import type { LiveEvent } from "./types";

async function fetchFeed<T = LiveEvent[]>(
  feed: string,
  params: Record<string, string> = {}
): Promise<T> {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`/api/live/${feed}${qs ? `?${qs}` : ""}`);
  if (!res.ok) throw new Error(`feed ${feed} failed`);
  return res.json();
}

export function useLiveEvents() {
  return useQuery({
    queryKey: ["live", "all"],
    queryFn: () => fetchFeed<LiveEvent[]>("all"),
    refetchInterval: 60_000,
    staleTime: 30_000,
  });
}

export function useEarthquakes() {
  return useQuery({
    queryKey: ["live", "usgs"],
    queryFn: () => fetchFeed<LiveEvent[]>("usgs"),
    refetchInterval: 60_000,
    staleTime: 30_000,
  });
}

export function useNaturalEvents() {
  return useQuery({
    queryKey: ["live", "eonet"],
    queryFn: () => fetchFeed<LiveEvent[]>("eonet"),
    refetchInterval: 5 * 60_000,
    staleTime: 60_000,
  });
}

export function useNews() {
  return useQuery({
    queryKey: ["live", "gdelt"],
    queryFn: () => fetchFeed<LiveEvent[]>("gdelt"),
    refetchInterval: 5 * 60_000,
    staleTime: 60_000,
  });
}

export function useSatellites() {
  return useQuery({
    queryKey: ["live", "celestrak"],
    queryFn: () => fetchFeed<LiveEvent[]>("celestrak"),
    refetchInterval: 60 * 60_000,
    staleTime: 30 * 60_000,
  });
}

export interface WeatherResp {
  weather: any;
  air: any | null;
}

export function useWeather(lat = 19.4326, lng = -99.1332) {
  return useQuery({
    queryKey: ["live", "weather", lat, lng],
    queryFn: () =>
      fetchFeed<WeatherResp>("weather", {
        lat: String(lat),
        lng: String(lng),
      }),
    refetchInterval: 15 * 60_000,
    staleTime: 10 * 60_000,
  });
}
