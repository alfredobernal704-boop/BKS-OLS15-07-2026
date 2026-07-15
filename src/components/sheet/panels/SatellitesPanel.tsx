"use client";
import type { SheetState } from "@/lib/bk/store";
import { useEffect, useState } from "react";
import { Satellite, Radio, Filter } from "lucide-react";
import { loadSatellites, propagate, type SatState, type TrackedSat } from "@/lib/bk/satellites";
import { motion } from "framer-motion";
import { fadeUp, stagger } from "@/lib/ui/motion";

const CATS: { id: TrackedSat["category"] | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "iss", label: "ISS" },
  { id: "weather", label: "Weather" },
  { id: "science", label: "Science" },
  { id: "nav", label: "GPS" },
  { id: "starlink", label: "Starlink" },
];

export function SatellitesPanel({ state }: { state: SheetState }) {
  const [tles, setTles] = useState<TrackedSat[]>([]);
  const [states, setStates] = useState<SatState[]>([]);
  const [cat, setCat] = useState<(typeof CATS)[number]["id"]>("all");

  useEffect(() => {
    loadSatellites().then(setTles);
  }, []);

  useEffect(() => {
    if (tles.length === 0) return;
    const tick = () => {
      const now = new Date();
      const out: SatState[] = [];
      for (const t of tles) {
        const s = propagate(t, now);
        if (s) out.push(s);
      }
      setStates(out);
    };
    tick();
    const id = setInterval(tick, 2000);
    return () => clearInterval(id);
  }, [tles]);

  const filtered = cat === "all" ? states : states.filter((s) => s.category === cat);
  const limit = state === "full" ? 60 : state === "half" ? 12 : 4;

  return (
    <div className="space-y-4 pt-1">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-white/50">
          Orbital Radar · SGP4
        </div>
        <h2 className="text-[19px] font-semibold">Live Satellites</h2>
        <div className="mt-0.5 flex items-center gap-2 text-[12px] text-white/60">
          <span className="w-1.5 h-1.5 rounded-full bg-bk-green pulse-dot" />
          {states.length} tracked · CelesTrak TLE · updates 2s
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Kpi label="Tracked" value={states.length} />
        <Kpi label="LEO" value={states.filter((s) => s.altKm < 2000).length} />
        <Kpi label="Featured" value={states.filter((s) => ["iss", "science", "weather"].includes(s.category)).length} />
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1">
        <Filter className="w-3.5 h-3.5 text-white/40 shrink-0" />
        {CATS.map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11.5px] border transition-colors ${
              cat === c.id
                ? "bg-bk-gold text-black border-bk-gold"
                : "bg-white/5 border-white/10 text-white/75"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <motion.div
        variants={stagger(0.02)}
        initial="initial"
        animate="animate"
        className="space-y-1.5"
      >
        {filtered.slice(0, limit).map((s) => (
          <motion.div
            key={s.noradId}
            variants={fadeUp}
            className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.03] p-3"
          >
            <div className="w-10 h-10 rounded-lg grid place-items-center bg-bk-cyan/15 border border-bk-cyan/30">
              <Satellite className="w-4.5 h-4.5 text-bk-cyan" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13.5px] font-medium truncate">{s.name}</div>
              <div className="text-[11.5px] text-white/55 tabular-nums">
                {s.lat.toFixed(2)}°, {s.lng.toFixed(2)}° · {s.altKm.toFixed(0)} km
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11.5px] tabular-nums text-white/85">
                {(s.speedKms).toFixed(2)} km/s
              </div>
              <div className="flex items-center gap-1 justify-end text-[10px] text-bk-green">
                <Radio className="w-3 h-3 pulse-dot" /> live
              </div>
            </div>
          </motion.div>
        ))}
        {states.length === 0 && (
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6 text-center text-sm text-white/50">
            Loading TLE catalog…
          </div>
        )}
      </motion.div>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-white/5 border border-white/8 p-2.5 text-center">
      <div className="text-[16px] font-semibold tabular-nums text-bk-cyan">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-white/55">{label}</div>
    </div>
  );
}
