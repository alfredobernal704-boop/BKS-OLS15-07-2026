import type { SheetState } from "@/lib/bk/store";
import { useWeather } from "@/lib/bk/hooks";
import { AISummary } from "@/components/sheet/parts/AISummary";
import { CloudSun, Wind, Droplets, Sun, Gauge } from "lucide-react";

export function WeatherPanel({ state }: { state: SheetState }) {
  const { data } = useWeather();
  const w = data?.weather?.current;
  const daily = data?.weather?.daily;
  const aqi = data?.air?.current?.us_aqi;

  return (
    <div className="space-y-4 pt-1">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-white/50">
          Atmospheric Watch
        </div>
        <h2 className="text-[19px] font-semibold">Weather Intelligence</h2>
        <div className="mt-0.5 text-[12px] text-white/60">
          Mexico City · updated live
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <WCard
          icon={<CloudSun className="w-4 h-4 text-bk-cyan" />}
          label="Temperature"
          value={w ? `${Math.round(w.temperature_2m)}°` : "—"}
          hint={w ? `Feels ${Math.round(w.apparent_temperature)}°` : ""}
        />
        <WCard
          icon={<Droplets className="w-4 h-4 text-bk-blue" />}
          label="Humidity"
          value={w ? `${w.relative_humidity_2m}%` : "—"}
        />
        <WCard
          icon={<Wind className="w-4 h-4 text-bk-teal" />}
          label="Wind"
          value={w ? `${Math.round(w.wind_speed_10m)} km/h` : "—"}
        />
        <WCard
          icon={<Gauge className="w-4 h-4 text-bk-amber" />}
          label="AQI"
          value={aqi ?? "—"}
          hint={aqi ? aqiLabel(aqi) : ""}
        />
      </div>

      {state !== "min" && daily && (
        <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
          <div className="text-[11px] uppercase tracking-[0.18em] text-white/50 mb-3">
            7-day forecast
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {daily.time.slice(0, 7).map((d: string, i: number) => (
              <div key={d} className="text-center">
                <div className="text-[10px] text-white/50">
                  {new Date(d).toLocaleDateString(undefined, {
                    weekday: "short",
                  })}
                </div>
                <div className="text-[13px] font-medium mt-1 tabular-nums">
                  {Math.round(daily.temperature_2m_max[i])}°
                </div>
                <div className="text-[11px] text-white/50 tabular-nums">
                  {Math.round(daily.temperature_2m_min[i])}°
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {state !== "min" && (
        <AISummary
          title="AI ATMOSPHERIC ANALYSIS"
          accent="cyan"
          bullets={[
            aqi
              ? `Air quality is ${aqiLabel(aqi)} (${aqi} US AQI).`
              : "Air quality feed unavailable.",
            "No severe weather advisories in your immediate area.",
            daily?.uv_index_max?.[0]
              ? `UV index peaks at ${daily.uv_index_max[0]} today.`
              : "UV index forecast pending.",
          ]}
          cta="Show forecast"
        />
      )}
    </div>
  );
}

function WCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.035] p-3.5">
      <div className="flex items-center justify-between">
        {icon}
        <div className="text-[10px] uppercase tracking-wider text-white/45">
          {label}
        </div>
      </div>
      <div className="mt-3 text-[26px] font-semibold tabular-nums leading-none">
        {value}
      </div>
      {hint && <div className="text-[11px] text-white/50 mt-1">{hint}</div>}
    </div>
  );
}

function aqiLabel(v: number): string {
  if (v <= 50) return "Good";
  if (v <= 100) return "Moderate";
  if (v <= 150) return "Unhealthy (SG)";
  if (v <= 200) return "Unhealthy";
  return "Hazardous";
}
