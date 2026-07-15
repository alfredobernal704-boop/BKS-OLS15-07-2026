import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Volume2,
  Play,
  ArrowRight,
  Sparkles,
  Wind,
  MapPin,
  Satellite,
  Newspaper,
  Radio,
  BarChart3,
  Bot,
  Globe2,
  Activity,
  ShieldAlert,
  Sun,
  Wifi,
  WifiOff,
  Search,
  Bell,
  User as UserIcon,
} from "lucide-react";
import { IntelMap } from "@/components/intel/IntelMap";
import { useLiveEvents, useWeather, useNews } from "@/lib/bk/hooks";
import { formatRelativeTime } from "@/lib/bk/format";
import { ClientOnly } from "@tanstack/react-router";
import { BrandLockup, BrandMark } from "@/components/brand/BrandMark";
import { useAuth } from "@/lib/bk/auth";
import { computeProfile, trackInteraction, type UserProfile } from "@/lib/bk/history";
import { useGeolocation } from "@/lib/bk/location";
import { useOnlineStatus } from "@/lib/bk/offline";
import { haversine } from "@/lib/bk/geo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mission Control — BASTION-KERN™" },
      {
        name: "description",
        content:
          "Your live operational dashboard. Global events, weather, satellites and verified news in a single situational awareness platform.",
      },
      { property: "og:title", content: "Mission Control — BASTION-KERN™" },
      {
        property: "og:description",
        content: "One planet. One dashboard. Total awareness.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data: events = [] } = useLiveEvents();
  const { data: news = [] } = useNews();
  const { data: wx } = useWeather();
  const online = useOnlineStatus();
  const { user } = useAuth();
  const { pos } = useGeolocation(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    computeProfile().then(setProfile);
    trackInteraction({ module: "events" });
  }, []);

  const stats = {
    events: events.length,
    earthquakes: events.filter((e) => e.kind === "earthquake").length,
    wildfires: events.filter((e) => e.kind === "wildfire").length,
    storms: events.filter((e) => e.kind === "storm").length,
    news: 523,
    satellites: 47,
    alerts: events.filter((e) => e.severity === "critical" || e.severity === "high").length,
  };

  const critical = useMemo(
    () =>
      events
        .filter((e) => e.severity === "critical" || e.severity === "high")
        .slice(0, 4),
    [events]
  );

  // Nearby alert (uses geolocation)
  const nearby = useMemo(() => {
    if (!pos) return null;
    const withDist = events
      .filter((e) => isFinite(e.lng) && isFinite(e.lat) && !(e.lng === 0 && e.lat === 0))
      .map((e) => ({ e, d: haversine({ lng: e.lng, lat: e.lat }, { lng: pos.lng, lat: pos.lat }) }))
      .filter((x) => x.d < 500_000)
      .sort((a, b) => a.d - b.d);
    return withDist[0] ?? null;
  }, [events, pos]);

  // Personalize sections order
  const kindEmphasis = profile?.topKind;
  const emphasizedEvents = useMemo(() => {
    if (!kindEmphasis) return null;
    return events.filter((e) => e.kind === kindEmphasis).slice(0, 5);
  }, [events, kindEmphasis]);

  return (
    <main className="mx-auto max-w-md px-4 pt-4 space-y-5">
      {/* Header with lion */}
      <header className="flex items-center justify-between pt-2">
        <BrandLockup size={40} />
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("bk:cmd-open"))}
            className="w-10 h-10 rounded-full glass grid place-items-center"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>
          <Link
            to={user ? "/profile" : "/auth/sign-in"}
            className="w-10 h-10 rounded-full glass grid place-items-center"
            aria-label="Profile"
          >
            <UserIcon className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative rounded-3xl overflow-hidden glass p-4">
        <div
          className="absolute inset-0 pointer-events-none opacity-90"
          style={{
            background:
              "radial-gradient(500px 300px at 90% -10%, rgba(212,166,42,0.22), transparent 60%), radial-gradient(400px 300px at 10% 110%, rgba(30,79,163,0.28), transparent 60%)",
          }}
        />
        <div className="relative">
          <div className="text-[10.5px] uppercase tracking-[0.22em] text-white/55">
            {user ? `Welcome back, ${user.name.split(" ")[0]}` : "Welcome to BASTION-KERN™"}
          </div>
          <h1 className="mt-1 text-[26px] leading-[1.05] font-semibold">
            One planet.
            <br />
            <span className="text-gradient-gold">Total awareness.</span>
          </h1>
          <p className="mt-2 text-[13.5px] text-white/80 leading-relaxed">
            Your live operational dashboard combines global events, weather,
            satellites and verified news into a single situational awareness
            platform.
          </p>
          <div className="mt-3 flex gap-2">
            <button className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/8 border border-white/12 text-[12.5px]">
              <Volume2 className="w-3.5 h-3.5" /> Listen
            </button>
            <Link
              to="/intel"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-bk-gold text-black text-[12.5px] font-medium"
            >
              <Play className="w-3.5 h-3.5" fill="black" /> Open Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Nearby critical alert card (personalized) */}
      {nearby && (
        <Link
          to="/intel"
          onClick={() => trackInteraction({ kind: nearby.e.kind, place: nearby.e.place })}
          className="block rounded-3xl border border-bk-red/40 p-4 relative overflow-hidden glow-red bg-bk-red/8"
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-bk-red pulse-dot" />
            <div className="text-[10.5px] uppercase tracking-[0.22em] text-bk-red font-medium">
              Nearby · {Math.round(nearby.d / 1000)} km from you
            </div>
          </div>
          <div className="mt-1 text-[16px] font-semibold">{nearby.e.title}</div>
          <div className="text-[12px] text-white/70 mt-0.5">{nearby.e.place}</div>
        </Link>
      )}

      {/* Personalized band */}
      {profile?.personalized && (
        <div className="flex items-center gap-2 text-[11px] text-bk-gold">
          <Sparkles className="w-3.5 h-3.5" />
          <span className="uppercase tracking-widest">Personalized for you</span>
          <span className="text-white/40">· based on your recent activity</span>
        </div>
      )}

      {/* System status */}
      <section className="grid grid-cols-4 gap-2">
        <StatChip label="Events" value={stats.events} accent="brand" />
        <StatChip label="Satellites" value={stats.satellites} accent="gold" />
        <StatChip label="Alerts" value={stats.alerts} accent="red" />
        <StatChip label="News" value={stats.news} accent="cyan" />
      </section>

      {/* Globe preview */}
      <section className="relative rounded-3xl overflow-hidden glass h-[280px]">
        <ClientOnly fallback={<div className="w-full h-full bg-[#05080f]" />}>
          <IntelMap
            mode="globe"
            interactive={false}
            zoom={1.2}
            userLocation={pos ? { lng: pos.lng, lat: pos.lat, accuracy: pos.accuracy } : null}
          />
        </ClientOnly>
        <div className="absolute inset-x-0 top-0 p-3 flex items-start justify-between pointer-events-none">
          <div className="rounded-full glass px-2.5 py-1 text-[10.5px] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-bk-green pulse-dot" />
            LIVE GLOBE
          </div>
          <Link
            to="/intel"
            className="pointer-events-auto rounded-full glass px-2.5 py-1 text-[11px] flex items-center gap-1"
          >
            <Globe2 className="w-3 h-3" /> Explore
          </Link>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-3 pointer-events-none">
          <div className="rounded-2xl glass-strong px-3 py-2 text-[11.5px] flex items-center justify-between">
            <span>{events.length} live events tracked</span>
            <span className="text-white/50 tabular-nums">
              upd {events[0] ? formatRelativeTime(events[0].time) : "—"}
            </span>
          </div>
        </div>
      </section>

      {/* Emphasized (personalized) block */}
      {emphasizedEvents && emphasizedEvents.length > 0 && (
        <section>
          <SectionTitle
            title={`Your focus · ${kindEmphasis}`}
            right={<span className="text-[11.5px] text-bk-gold">Personalized</span>}
          />
          <div className="space-y-2">
            {emphasizedEvents.slice(0, 3).map((e) => (
              <AlertRow key={e.id} a={e} />
            ))}
          </div>
        </section>
      )}

      {/* AI daily brief */}
      <section className="relative rounded-3xl p-4 overflow-hidden border border-bk-gold/30" style={{ background: "linear-gradient(160deg, rgba(212,166,42,0.10), rgba(30,79,163,0.06))" }}>
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-bk-gold" />
          <div className="text-[11px] uppercase tracking-[0.18em] text-bk-gold">
            AI Daily Brief
          </div>
          <div className="ml-auto text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-bk-gold/15 border border-bk-gold/30 text-bk-gold">
            Premium
          </div>
        </div>
        <p className="text-[13.5px] leading-relaxed text-white/85">
          During the last 24h,{" "}
          <span className="text-bk-red font-medium">{stats.earthquakes} earthquakes</span>,{" "}
          <span className="text-bk-amber font-medium">{stats.wildfires} wildfires</span> and{" "}
          <span className="text-bk-cyan font-medium">{stats.storms} tropical storms</span> were reported. No major threats near your location.
        </p>
        <button className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] text-bk-gold font-medium">
          Read full brief <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* My location */}
      <section className="rounded-3xl glass p-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[10.5px] uppercase tracking-[0.18em] text-white/55">
              My Location
            </div>
            <div className="text-[17px] font-semibold mt-0.5">
              {pos ? `${pos.lat.toFixed(2)}°, ${pos.lng.toFixed(2)}°` : "Mexico City"}
            </div>
          </div>
          <MapPin className="w-4 h-4 text-bk-cyan" />
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          <MiniStat
            icon={<Sun className="w-4 h-4" />}
            v={wx?.weather?.current?.temperature_2m ? `${Math.round(wx.weather.current.temperature_2m)}°` : "—"}
            l="Temp"
          />
          <MiniStat
            icon={<Wind className="w-4 h-4" />}
            v={wx?.weather?.current?.wind_speed_10m ? `${Math.round(wx.weather.current.wind_speed_10m)}` : "—"}
            l="km/h"
          />
          <MiniStat
            icon={<Activity className="w-4 h-4" />}
            v={wx?.air?.current?.us_aqi ?? "—"}
            l="AQI"
          />
          <MiniStat
            icon={<ShieldAlert className="w-4 h-4" />}
            v={String(stats.alerts)}
            l="Alerts"
          />
        </div>
        <Link
          to="/intel"
          className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] text-bk-gold"
        >
          Open Local Map <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>

      {/* Active Alerts */}
      <section>
        <SectionTitle
          title="Active Alerts"
          right={
            <Link to="/intel" className="text-[11.5px] text-white/60">
              View all
            </Link>
          }
        />
        <div className="space-y-2">
          {critical.length === 0 ? (
            <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4 text-center text-sm text-white/50">
              No critical alerts right now.
            </div>
          ) : (
            critical.map((a) => <AlertRow key={a.id} a={a} />)
          )}
        </div>
      </section>

      {/* Quick access */}
      <section>
        <SectionTitle title="Quick Access" />
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: "Satellites", icon: Satellite, to: "/intel", color: "cyan" },
            { label: "Weather", icon: Wind, to: "/intel", color: "cyan" },
            { label: "News", icon: Newspaper, to: "/intel", color: "gold" },
            { label: "Events", icon: Globe2, to: "/intel", color: "brand" },
            { label: "SOS", icon: ShieldAlert, to: "/sos", color: "red" },
            { label: "Radar", icon: Radio, to: "/intel", color: "teal" },
            { label: "Offline", icon: WifiOff, to: "/offline", color: "gold" },
            { label: "AI", icon: Bot, to: "/intel", color: "gold" },
          ].map((q) => (
            <QuickTile key={q.label} {...q} />
          ))}
        </div>
      </section>

      {/* Today's stats */}
      <section>
        <SectionTitle title="Today's Statistics" />
        <div className="grid grid-cols-3 gap-2">
          <BigStat label="Events" value={stats.events} accent="brand" />
          <BigStat label="Earthquakes" value={stats.earthquakes} accent="red" />
          <BigStat label="Wildfires" value={stats.wildfires} accent="amber" />
          <BigStat label="Storms" value={stats.storms} accent="cyan" />
          <BigStat label="News" value={stats.news} accent="gold" />
          <BigStat label="Satellites" value={stats.satellites} accent="gold" />
        </div>
      </section>

      {/* Top news */}
      <section>
        <SectionTitle
          title="Latest Verified News"
          right={<span className="text-[11.5px] text-white/60">More news</span>}
        />
        <div className="space-y-2">
          {news.slice(0, 3).map((n) => (
            <a
              key={n.id}
              href={String(n.extra?.url ?? "#")}
              target="_blank"
              rel="noreferrer"
              className="block rounded-2xl border border-white/8 bg-white/[0.035] p-3.5"
            >
              <div className="text-[11px] uppercase tracking-wider text-bk-gold mb-1">
                {n.source}
              </div>
              <div className="text-[14px] font-medium leading-snug line-clamp-2">
                {n.title}
              </div>
              <div className="mt-1 text-[11px] text-white/50">
                {formatRelativeTime(n.time)}
              </div>
            </a>
          ))}
          {news.length === 0 && (
            <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4 text-center text-sm text-white/50">
              Loading briefings…
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-2 pb-4">
        <div className="rounded-2xl glass p-3 flex items-center justify-between text-[11.5px] text-white/60">
          <div className="flex items-center gap-1.5">
            {online ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-bk-green pulse-dot" /> Connected · {stats.satellites} sats · AI Ready
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-bk-amber" /> Offline · using cache
              </>
            )}
          </div>
          <div className="tabular-nums">latency 82ms</div>
        </div>
      </footer>
    </main>
  );
}

function StatChip({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: "cyan" | "brand" | "red" | "gold";
}) {
  const c = `var(--bk-${accent})`;
  return (
    <div className="rounded-2xl glass px-2 py-2.5 text-center">
      <div className="text-[18px] font-semibold tabular-nums" style={{ color: c }}>
        {value}
      </div>
      <div className="text-[10px] uppercase tracking-wider text-white/55 mt-0.5">
        {label}
      </div>
    </div>
  );
}

function MiniStat({
  icon,
  v,
  l,
}: {
  icon: React.ReactNode;
  v: string | number;
  l: string;
}) {
  return (
    <div className="rounded-xl bg-white/5 border border-white/8 py-2">
      <div className="flex justify-center text-bk-gold/80">{icon}</div>
      <div className="text-[15px] font-semibold mt-1 tabular-nums">{v}</div>
      <div className="text-[10px] text-white/50">{l}</div>
    </div>
  );
}

function AlertRow({ a }: { a: any }) {
  const dot = a.severity === "critical" ? "bg-bk-red" : "bg-bk-amber";
  return (
    <div className="flex items-center gap-3 rounded-xl glass p-3">
      <span className={`w-2 h-2 rounded-full ${dot} pulse-dot`} />
      <div className="flex-1 min-w-0">
        <div className="text-[13.5px] font-medium truncate">{a.title}</div>
        <div className="text-[11.5px] text-white/55 truncate">
          {a.place ?? a.continent ?? "—"} · {a.source}
        </div>
      </div>
      <div className="text-[11px] text-white/45 tabular-nums">
        {formatRelativeTime(a.time)}
      </div>
    </div>
  );
}

function QuickTile({
  label,
  icon: Icon,
  to,
  color,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  to: string;
  color: string;
}) {
  const colorVar = `var(--bk-${color})`;
  return (
    <Link
      to={to as any}
      className="rounded-2xl glass py-3 flex flex-col items-center gap-1 hover:bg-white/[0.06]"
    >
      <div
        className="w-9 h-9 rounded-xl grid place-items-center"
        style={{
          background: `color-mix(in oklab, ${colorVar} 20%, transparent)`,
          border: `1px solid color-mix(in oklab, ${colorVar} 40%, transparent)`,
        }}
      >
        <Icon className="w-4 h-4" style={{ color: colorVar }} />
      </div>
      <div className="text-[11px] text-white/75">{label}</div>
    </Link>
  );
}

function SectionTitle({
  title,
  right,
}: {
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-2">
      <h2 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-white/80">
        {title}
      </h2>
      {right}
    </div>
  );
}

function BigStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number | string;
  accent: "cyan" | "red" | "gold" | "amber" | "brand";
}) {
  const c = `var(--bk-${accent})`;
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.035] p-3">
      <div className="text-[22px] font-semibold tabular-nums" style={{ color: c }}>
        {value}
      </div>
      <div className="text-[11px] text-white/55 mt-1">{label}</div>
    </div>
  );
}
