import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { AlertTriangle, ChevronRight, Radio, ArrowLeft } from "lucide-react";
import { useLiveEvents } from "@/lib/bk/hooks";
import { formatRelativeTime } from "@/lib/bk/format";
import { motion } from "framer-motion";
import { fadeUp, stagger } from "@/lib/ui/motion";

export const Route = createFileRoute("/alerts")({
  head: () => ({
    meta: [
      { title: "Alerts — BASTION-KERN™" },
      {
        name: "description",
        content:
          "Live critical alerts feed. Seismic, volcanic, storm and civil warnings ranked by severity.",
      },
      { property: "og:title", content: "Alerts — BASTION-KERN™" },
      {
        property: "og:description",
        content: "Every warning that matters, in real time.",
      },
    ],
  }),
  component: AlertsPage,
});

function AlertsPage() {
  const { data: events = [] } = useLiveEvents();
  const alerts = useMemo(
    () =>
      events
        .filter((e) => e.severity === "critical" || e.severity === "high")
        .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()),
    [events],
  );

  return (
    <main className="mx-auto max-w-md px-4 pt-4 pb-4 space-y-4">
      <header className="flex items-center gap-3 pt-2">
        <Link to="/" className="w-9 h-9 rounded-full glass grid place-items-center">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-bk-amber">
            Live Feed
          </div>
          <h1 className="text-[22px] font-semibold leading-tight">Alerts</h1>
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-[11px] text-white/60">
          <span className="w-1.5 h-1.5 rounded-full bg-bk-green pulse-dot" />
          Live · {alerts.length}
        </div>
      </header>

      <section className="grid grid-cols-3 gap-2">
        <Kpi label="Critical" value={alerts.filter((a) => a.severity === "critical").length} color="var(--bk-red)" />
        <Kpi label="High" value={alerts.filter((a) => a.severity === "high").length} color="var(--bk-amber)" />
        <Kpi label="Sources" value={new Set(alerts.map((a) => a.source)).size} color="var(--bk-cyan)" />
      </section>

      {alerts.length === 0 ? (
        <div className="rounded-2xl glass p-8 text-center">
          <Radio className="w-8 h-8 mx-auto text-bk-green mb-3 pulse-dot" />
          <div className="text-[14px] font-medium">All quiet</div>
          <div className="text-[12px] text-white/55 mt-1">
            No critical alerts right now.
          </div>
        </div>
      ) : (
        <motion.ul
          variants={stagger(0.04)}
          initial="initial"
          animate="animate"
          className="space-y-2"
        >
          {alerts.slice(0, 60).map((a) => (
            <motion.li key={a.id} variants={fadeUp}>
              <button className="w-full text-left rounded-2xl glass p-3.5 flex items-center gap-3 hover:bg-white/[0.06]">
                <div
                  className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${a.severity === "critical" ? "bg-bk-red/15 border border-bk-red/40" : "bg-bk-amber/15 border border-bk-amber/40"}`}
                >
                  <AlertTriangle
                    className={`w-4.5 h-4.5 ${a.severity === "critical" ? "text-bk-red" : "text-bk-amber"}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-medium truncate">{a.title}</div>
                  <div className="text-[11.5px] text-white/55 truncate">
                    {a.place ?? a.continent ?? "—"} · {a.source} · {formatRelativeTime(a.time)}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-white/40 shrink-0" />
              </button>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </main>
  );
}

function Kpi({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-2xl glass p-3 text-center">
      <div className="text-[22px] font-semibold tabular-nums" style={{ color }}>
        {value}
      </div>
      <div className="text-[10px] uppercase tracking-wider text-white/55 mt-0.5">
        {label}
      </div>
    </div>
  );
}
