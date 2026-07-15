import type { SheetState } from "@/lib/bk/store";
import { MapPin, Car, Hospital, ShieldAlert, Sparkles } from "lucide-react";

export function LocalPanel({ state }: { state: SheetState }) {
  return (
    <div className="space-y-4 pt-1">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-bk-teal">
          Local Intelligence
        </div>
        <h2 className="text-[19px] font-semibold">Around you, right now</h2>
        <div className="mt-0.5 flex items-center gap-2 text-[12px] text-white/60">
          <span className="w-1.5 h-1.5 rounded-full bg-bk-green pulse-dot" />
          18 active events in your area
        </div>
      </div>

      <div className="flex overflow-x-auto no-scrollbar -mx-4 px-4 gap-2">
        {["Nearby", "Incidents", "Weather", "Satellite", "Traffic", "Services", "AI Insights"].map(
          (t, i) => (
            <button
              key={t}
              className={`shrink-0 text-[12.5px] px-3 py-1.5 rounded-full border ${
                i === 0
                  ? "bg-bk-teal/20 border-bk-teal/50"
                  : "bg-white/5 border-white/10 text-white/70"
              }`}
            >
              {t}
            </button>
          )
        )}
      </div>

      <div className="space-y-2">
        {[
          {
            title: "Traffic congestion",
            place: "Av. Constitución",
            eta: "8 min",
            icon: Car,
            color: "var(--bk-amber)",
          },
          {
            title: "Hospital available",
            place: "General San Juan",
            eta: "2.4 km",
            icon: Hospital,
            color: "var(--bk-green)",
          },
          {
            title: "Police checkpoint",
            place: "Highway 15",
            eta: "5 min",
            icon: ShieldAlert,
            color: "var(--bk-violet)",
          },
        ].map((r) => {
          const Icon = r.icon;
          return (
            <div
              key={r.title}
              className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.035] p-3"
            >
              <div
                className="w-9 h-9 rounded-lg grid place-items-center"
                style={{
                  background: `color-mix(in oklab, ${r.color} 18%, transparent)`,
                  border: `1px solid color-mix(in oklab, ${r.color} 35%, transparent)`,
                }}
              >
                <Icon className="w-4 h-4" style={{ color: r.color }} />
              </div>
              <div className="flex-1">
                <div className="text-[13.5px] font-medium">{r.title}</div>
                <div className="text-[11.5px] text-white/50 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {r.place}
                </div>
              </div>
              <div className="text-[12px] text-white/60 tabular-nums">{r.eta}</div>
            </div>
          );
        })}
      </div>

      {state !== "min" && (
        <div className="rounded-2xl p-4 border border-bk-teal/25 bg-bk-teal/8">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-bk-teal" />
            <div className="text-[11px] uppercase tracking-[0.18em] text-bk-teal">
              AI recommends
            </div>
          </div>
          <ul className="space-y-1.5 text-[13px] text-white/85">
            <li>· Strong rain expected in 35 min. Avoid downtown.</li>
            <li>· Traffic congestion likely on your usual route.</li>
            <li>· Nearest hospital 2.4 km — 4 min drive.</li>
          </ul>
        </div>
      )}
    </div>
  );
}
