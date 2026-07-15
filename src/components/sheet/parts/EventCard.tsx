import { motion } from "framer-motion";
import type { LiveEvent } from "@/lib/bk/types";
import { formatRelativeTime, formatCoords } from "@/lib/bk/format";
import {
  Activity,
  Flame,
  Wind,
  Mountain,
  Waves,
  Satellite,
  Newspaper,
  CloudRain,
  MapPin,
  Star,
  Bell,
  Share2,
  ShieldCheck,
} from "lucide-react";

const iconMap = {
  earthquake: Activity,
  wildfire: Flame,
  storm: Wind,
  cyclone: Wind,
  volcano: Mountain,
  flood: Waves,
  satellite: Satellite,
  news: Newspaper,
  weather: CloudRain,
};

const severityColor = {
  critical: "var(--bk-red)",
  high: "#ff7a3d",
  medium: "var(--bk-amber)",
  low: "var(--bk-green)",
  info: "var(--bk-cyan)",
};

export function EventCard({ event }: { event: LiveEvent }) {
  const Icon = iconMap[event.kind] ?? Activity;
  const color = severityColor[event.severity];
  return (
    <motion.div
      whileTap={{ scale: 0.985 }}
      className="rounded-2xl border border-white/8 bg-white/[0.035] hover:bg-white/[0.06] transition-colors p-3.5"
    >
      <div className="flex items-start gap-3">
        <div
          className="w-11 h-11 shrink-0 rounded-xl grid place-items-center"
          style={{
            background: `color-mix(in oklab, ${color} 20%, transparent)`,
            border: `1px solid color-mix(in oklab, ${color} 40%, transparent)`,
          }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-[14.5px] font-semibold truncate">
              {event.title}
            </h3>
            {event.verified && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-bk-green/15 text-bk-green border border-bk-green/25 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Verified
              </span>
            )}
          </div>
          {(event.place || event.continent) && (
            <div className="text-[12.5px] text-white/60 truncate">
              {event.place ?? ""}
              {event.place && event.continent ? " · " : ""}
              {event.continent ?? ""}
            </div>
          )}
          <div className="mt-1 flex items-center gap-3 text-[11.5px] text-white/45">
            <span>{formatRelativeTime(event.time)}</span>
            <span>·</span>
            <span>{event.source}</span>
            {event.lat !== 0 && event.lng !== 0 && (
              <>
                <span>·</span>
                <span className="hidden sm:inline">
                  {formatCoords(event.lat, event.lng)}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 text-[11.5px]">
        <ActionChip icon={<MapPin className="w-3.5 h-3.5" />} label="Open" />
        <ActionChip icon={<Star className="w-3.5 h-3.5" />} label="Save" />
        <ActionChip icon={<Bell className="w-3.5 h-3.5" />} label="Notify" />
        <ActionChip icon={<Share2 className="w-3.5 h-3.5" />} label="Share" />
      </div>
    </motion.div>
  );
}

function ActionChip({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/6 hover:bg-white/12 border border-white/10 text-white/80">
      {icon}
      {label}
    </button>
  );
}
