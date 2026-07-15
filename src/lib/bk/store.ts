import { create } from "zustand";
import type { Module } from "./types";

export type SheetState = "min" | "half" | "full";

interface BKState {
  module: Module;
  sheet: SheetState;
  category: string;
  timelineStep: number; // index in TIMELINE_STEPS
  setModule: (m: Module) => void;
  setSheet: (s: SheetState) => void;
  setCategory: (c: string) => void;
  setTimeline: (i: number) => void;
}

export const useBK = create<BKState>((set) => ({
  module: "events",
  sheet: "min",
  category: "all",
  timelineStep: 0,
  setModule: (m) => set({ module: m }),
  setSheet: (s) => set({ sheet: s }),
  setCategory: (c) => set({ category: c }),
  setTimeline: (i) => set({ timelineStep: i }),
}));

export const TIMELINE_STEPS = [
  "Now",
  "+1h",
  "+3h",
  "+6h",
  "+12h",
  "Tomorrow",
  "7 Days",
];
