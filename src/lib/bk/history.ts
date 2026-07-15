import { get as idbGet, set as idbSet } from "idb-keyval";
import { useEffect, useState } from "react";
import type { EventKind, Module } from "./types";

export interface Interaction {
  ts: number;
  module?: Module;
  kind?: EventKind;
  place?: string;
  eventId?: string;
}

const KEY = "bk_interactions_v1";
const MAX = 500;

export async function trackInteraction(i: Omit<Interaction, "ts">): Promise<void> {
  if (typeof window === "undefined") return;
  const arr = ((await idbGet<Interaction[]>(KEY)) ?? []).slice(-MAX + 1);
  arr.push({ ...i, ts: Date.now() });
  await idbSet(KEY, arr);
}

export async function getInteractions(): Promise<Interaction[]> {
  if (typeof window === "undefined") return [];
  return (await idbGet<Interaction[]>(KEY)) ?? [];
}

export interface UserProfile {
  topKind: EventKind | null;
  topModule: Module | null;
  topPlace: string | null;
  totalInteractions: number;
  personalized: boolean; // true once we have enough data
}

export async function computeProfile(): Promise<UserProfile> {
  const all = await getInteractions();
  if (all.length < 5) {
    return {
      topKind: null,
      topModule: null,
      topPlace: null,
      totalInteractions: all.length,
      personalized: false,
    };
  }
  const week = Date.now() - 7 * 24 * 3600 * 1000;
  const recent = all.filter((i) => i.ts >= week);
  const kinds = tally(recent.map((i) => i.kind).filter(Boolean) as string[]);
  const mods = tally(recent.map((i) => i.module).filter(Boolean) as string[]);
  const places = tally(recent.map((i) => i.place).filter(Boolean) as string[]);
  return {
    topKind: (top(kinds) as EventKind) ?? null,
    topModule: (top(mods) as Module) ?? null,
    topPlace: top(places),
    totalInteractions: all.length,
    personalized: true,
  };
}

function tally(arr: string[]) {
  const m = new Map<string, number>();
  for (const s of arr) m.set(s, (m.get(s) ?? 0) + 1);
  return m;
}
function top(m: Map<string, number>): string | null {
  let best: string | null = null;
  let n = 0;
  for (const [k, v] of m) if (v > n) { n = v; best = k; }
  return best;
}

export function useProfile() {
  const [p, setP] = useState<UserProfile | null>(null);
  useEffect(() => {
    let alive = true;
    computeProfile().then((r) => alive && setP(r));
    return () => { alive = false; };
  }, []);
  return p;
}
