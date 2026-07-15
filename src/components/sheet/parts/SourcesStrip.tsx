const SOURCES = [
  "NASA",
  "NOAA",
  "USGS",
  "ESA",
  "EMSC",
  "Copernicus",
  "GDACS",
  "OpenSky",
  "MarineTraffic",
];

export function SourcesStrip() {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-3.5">
      <div className="text-[11px] uppercase tracking-[0.18em] text-white/50 mb-2">
        Live Sources
      </div>
      <div className="flex flex-wrap gap-1.5">
        {SOURCES.map((s) => (
          <span
            key={s}
            className="inline-flex items-center gap-1.5 text-[11.5px] px-2 py-1 rounded-full bg-white/5 border border-white/10 text-white/75"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-bk-green pulse-dot" />
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}
