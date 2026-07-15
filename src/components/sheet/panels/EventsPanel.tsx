import { useMemo } from "react";
import type { SheetState } from "@/lib/bk/store";
import { useLiveEvents } from "@/lib/bk/hooks";
import { useBK } from "@/lib/bk/store";
import { EventCard } from "@/components/sheet/parts/EventCard";
import { CategoryChips } from "@/components/sheet/parts/CategoryChips";
import { AISummary } from "@/components/sheet/parts/AISummary";
import { QuickStats } from "@/components/sheet/parts/QuickStats";
import { SourcesStrip } from "@/components/sheet/parts/SourcesStrip";
import { Search, SlidersHorizontal, MoreHorizontal } from "lucide-react";
import { formatRelativeTime } from "@/lib/bk/format";

export function EventsPanel({ state }: { state: SheetState }) {
  const { data = [] } = useLiveEvents();
  const { category } = useBK();

  const filtered = useMemo(() => {
    if (category === "all") return data;
    return data.filter((e) => e.kind === category);
  }, [data, category]);

  const stats = useMemo(() => {
    const s = {
      earthquake: 0,
      storm: 0,
      wildfire: 0,
      flood: 0,
      volcano: 0,
      news: 0,
      satellite: 0,
      weather: 0,
      cyclone: 0,
    } as Record<string, number>;
    for (const e of data) s[e.kind] = (s[e.kind] ?? 0) + 1;
    return s;
  }, [data]);

  const lastUpdate = data[0]?.time
    ? formatRelativeTime(data[0].time)
    : "just now";

  return (
    <div className="space-y-4 pt-1">
      {/* Header row */}
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-white/50">
            Live Intelligence
          </div>
          <h2 className="text-[19px] font-semibold leading-tight">
            Global Intelligence
          </h2>
          <div className="mt-0.5 flex items-center gap-2 text-[12px] text-white/60">
            <span className="w-1.5 h-1.5 rounded-full bg-bk-green pulse-dot" />
            {data.length} Live Events · Updated {lastUpdate}
          </div>
        </div>
        {state !== "min" && (
          <div className="flex items-center gap-1.5">
            <IconBtn>
              <SlidersHorizontal className="w-4 h-4" />
            </IconBtn>
            <IconBtn>
              <Search className="w-4 h-4" />
            </IconBtn>
            <IconBtn>
              <MoreHorizontal className="w-4 h-4" />
            </IconBtn>
          </div>
        )}
      </div>

      {state === "min" && (
        <div className="text-[12px] text-white/55 -mt-2">
          Tap or drag up to explore events, weather, satellites and more.
        </div>
      )}

      {state !== "min" && (
        <>
          <AISummary
            title="AI SUMMARY"
            bullets={[
              `${stats.earthquake ?? 0} earthquakes detected in the last 24h.`,
              `${stats.storm ?? 0} severe storms remain active.`,
              `${stats.wildfire ?? 0} wildfire events currently monitored.`,
              `${stats.volcano ?? 0} volcanic events tracked worldwide.`,
            ]}
            cta="Read Complete Brief"
          />

          <QuickStats
            items={[
              { label: "Earthquakes", value: stats.earthquake ?? 0 },
              { label: "Storms", value: stats.storm ?? 0 },
              { label: "Wildfires", value: stats.wildfire ?? 0 },
              { label: "Floods", value: stats.flood ?? 0 },
              { label: "Volcanoes", value: stats.volcano ?? 0 },
              { label: "News", value: 532, hint: "GDELT" },
              { label: "Satellites", value: 47, hint: "CelesTrak" },
              { label: "Alerts", value: stats.weather ?? 0 },
            ]}
          />

          <CategoryChips />

          <div className="space-y-2">
            <div className="text-[11px] uppercase tracking-[0.18em] text-white/50">
              Recent Events
            </div>
            {filtered.slice(0, state === "full" ? 60 : 8).map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
            {filtered.length === 0 && (
              <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6 text-center text-sm text-white/50">
                No events for this category yet.
              </div>
            )}
          </div>

          {state === "full" && (
            <>
              <AISummary
                title="AI INSIGHTS"
                accent="violet"
                bullets={[
                  "Earthquake frequency increased 18% during the last 24 hours.",
                  "No tsunami expected.",
                  "Risk remains Moderate.",
                ]}
                cta="Full Analysis"
              />
              <SourcesStrip />
            </>
          )}
        </>
      )}
    </div>
  );
}

function IconBtn({ children }: { children: React.ReactNode }) {
  return (
    <button className="w-9 h-9 rounded-full grid place-items-center bg-white/6 hover:bg-white/12 border border-white/10 text-white/80">
      {children}
    </button>
  );
}
