import { get as idbGet, set as idbSet, del as idbDel } from "idb-keyval";
import { useEffect, useState } from "react";

export interface OfflineArea {
  id: string;
  name: string;
  bbox: [number, number, number, number]; // [w, s, e, n]
  minZoom: number;
  maxZoom: number;
  tiles: number;
  bytes: number;
  createdAt: number;
}

const AREAS_KEY = "bk_offline_areas_v1";
const CACHE_NAME = "bk-tiles-v1";

const TILE_URL = (z: number, x: number, y: number) =>
  `https://basemaps.cartocdn.com/dark_all/${z}/${x}/${y}.png`;

function lng2tile(lng: number, z: number) {
  return Math.floor(((lng + 180) / 360) * 2 ** z);
}
function lat2tile(lat: number, z: number) {
  const rad = (lat * Math.PI) / 180;
  return Math.floor(
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * 2 ** z
  );
}

export function estimateTiles(bbox: [number, number, number, number], zMin: number, zMax: number): number {
  let n = 0;
  for (let z = zMin; z <= zMax; z++) {
    const x1 = lng2tile(bbox[0], z);
    const x2 = lng2tile(bbox[2], z);
    const y1 = lat2tile(bbox[3], z);
    const y2 = lat2tile(bbox[1], z);
    n += (Math.abs(x2 - x1) + 1) * (Math.abs(y2 - y1) + 1);
  }
  return n;
}

export async function listAreas(): Promise<OfflineArea[]> {
  return (await idbGet<OfflineArea[]>(AREAS_KEY)) ?? [];
}

export async function saveArea(a: OfflineArea): Promise<void> {
  const cur = await listAreas();
  await idbSet(AREAS_KEY, [...cur.filter((x) => x.id !== a.id), a]);
}

export async function removeArea(id: string): Promise<void> {
  const cur = await listAreas();
  await idbSet(AREAS_KEY, cur.filter((x) => x.id !== id));
}

export interface DownloadProgress {
  done: number;
  total: number;
  bytes: number;
}

export async function downloadArea(
  bbox: [number, number, number, number],
  zMin: number,
  zMax: number,
  onProgress: (p: DownloadProgress) => void,
  signal?: AbortSignal
): Promise<{ tiles: number; bytes: number }> {
  if (typeof caches === "undefined") throw new Error("Cache API unavailable");
  const cache = await caches.open(CACHE_NAME);
  const total = estimateTiles(bbox, zMin, zMax);
  let done = 0;
  let bytes = 0;
  for (let z = zMin; z <= zMax; z++) {
    const x1 = Math.min(lng2tile(bbox[0], z), lng2tile(bbox[2], z));
    const x2 = Math.max(lng2tile(bbox[0], z), lng2tile(bbox[2], z));
    const y1 = Math.min(lat2tile(bbox[3], z), lat2tile(bbox[1], z));
    const y2 = Math.max(lat2tile(bbox[3], z), lat2tile(bbox[1], z));
    for (let x = x1; x <= x2; x++) {
      for (let y = y1; y <= y2; y++) {
        if (signal?.aborted) throw new Error("aborted");
        const url = TILE_URL(z, x, y);
        try {
          const resp = await fetch(url, { mode: "cors" });
          if (resp.ok) {
            const clone = resp.clone();
            await cache.put(url, clone);
            const buf = await resp.blob();
            bytes += buf.size;
          }
        } catch {
          // swallow tile errors
        }
        done++;
        if (done % 4 === 0 || done === total) onProgress({ done, total, bytes });
      }
    }
  }
  onProgress({ done, total, bytes });
  return { tiles: done, bytes };
}

export async function clearAllTiles() {
  if (typeof caches === "undefined") return;
  await caches.delete(CACHE_NAME);
}

export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine
  );
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}
