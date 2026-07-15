"use client";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useAnimation,
  PanInfo,
  AnimatePresence,
} from "framer-motion";
import { useBK, type SheetState } from "@/lib/bk/store";
import { EventsPanel } from "@/components/sheet/panels/EventsPanel";
import { WeatherPanel } from "@/components/sheet/panels/WeatherPanel";
import { SatellitesPanel } from "@/components/sheet/panels/SatellitesPanel";
import { NewsPanel } from "@/components/sheet/panels/NewsPanel";
import { SOSPanel } from "@/components/sheet/panels/SOSPanel";
import { LocalPanel } from "@/components/sheet/panels/LocalPanel";
import type { Module } from "@/lib/bk/types";

const MODULES: Module[] = [
  "events",
  "weather",
  "satellites",
  "news",
  "sos",
  "local",
];

function heightFor(state: SheetState, vh: number) {
  if (state === "min") return Math.round(vh * 0.14);
  if (state === "half") return Math.round(vh * 0.52);
  return Math.round(vh * 0.9);
}

export function BottomSheet() {
  const { module, sheet, setSheet, setModule } = useBK();
  const [vh, setVh] = useState(800);
  const controls = useAnimation();
  const y = useMotionValue(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const measure = () => setVh(window.innerHeight);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    controls.start({
      height: heightFor(sheet, vh),
      transition: { type: "spring", stiffness: 340, damping: 34 },
    });
  }, [sheet, vh, controls]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    setDragging(false);
    const v = info.velocity.y;
    const current = heightFor(sheet, vh);
    const projected = current - info.offset.y;
    // decide next snap
    const points: SheetState[] = ["min", "half", "full"];
    const heights = points.map((p) => heightFor(p, vh));
    let idx = 0;
    let best = Infinity;
    heights.forEach((h, i) => {
      const d = Math.abs(h - projected);
      if (d < best) {
        best = d;
        idx = i;
      }
    });
    if (v > 700 && sheet !== "min") idx = Math.max(0, points.indexOf(sheet) - 1);
    if (v < -700 && sheet !== "full")
      idx = Math.min(2, points.indexOf(sheet) + 1);
    setSheet(points[idx]);
  };

  const swapModule = (dir: 1 | -1) => {
    const idx = MODULES.indexOf(module);
    const next = (idx + dir + MODULES.length) % MODULES.length;
    setModule(MODULES[next]);
  };

  return (
    <motion.div
      ref={sheetRef}
      animate={controls}
      initial={{ height: heightFor("min", vh) }}
      className="fixed bottom-[92px] inset-x-0 z-30 mx-auto max-w-md pointer-events-auto"
      style={{ willChange: "height" }}
    >
      <div className="glass-strong rounded-t-[28px] border-b-0 h-full flex flex-col overflow-hidden shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.6)]">
        {/* Drag handle area */}
        <motion.div
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0}
          style={{ y }}
          onDragStart={() => setDragging(true)}
          onDragEnd={onDragEnd}
          onTap={() => {
            if (dragging) return;
            setSheet(sheet === "min" ? "half" : sheet === "half" ? "full" : "min");
          }}
          className="pt-2.5 pb-1.5 flex flex-col items-center cursor-grab active:cursor-grabbing"
        >
          <div className="grabber" />
        </motion.div>

        {/* Content area */}
        <motion.div
          key={module}
          drag={sheet === "min" ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={(_, info) => {
            if (Math.abs(info.offset.x) > 60)
              swapModule(info.offset.x < 0 ? 1 : -1);
          }}
          initial={{ opacity: 0.3, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1 overflow-hidden"
        >
          <AnimatePresence mode="wait">
            <div className="h-full overflow-y-auto no-scrollbar px-4 pb-6">
              {module === "events" && <EventsPanel state={sheet} />}
              {module === "weather" && <WeatherPanel state={sheet} />}
              {module === "satellites" && <SatellitesPanel state={sheet} />}
              {module === "news" && <NewsPanel state={sheet} />}
              {module === "sos" && <SOSPanel state={sheet} />}
              {module === "local" && <LocalPanel state={sheet} />}
            </div>
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  );
}
