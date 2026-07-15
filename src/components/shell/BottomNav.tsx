import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Globe2, Bell, User, Siren } from "lucide-react";
import { motion } from "framer-motion";
import { useLiveEvents } from "@/lib/bk/hooks";
import { haptic } from "@/lib/ui/motion";

type Tab = {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
};
const tabs: Tab[] = [
  { to: "/", label: "Home", icon: Home },
  { to: "/intel", label: "Intel", icon: Globe2 },
  { to: "/alerts", label: "Alerts", icon: Bell },
  { to: "/profile", label: "Profile", icon: User },
];

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data: events = [] } = useLiveEvents();
  const critical = events.filter((e) => e.severity === "critical" || e.severity === "high").length;

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 pb-[max(env(safe-area-inset-bottom),0.75rem)] px-3 pointer-events-none">
      <div className="relative mx-auto max-w-md pointer-events-auto">
        <Link
          to="/sos"
          className="absolute left-1/2 -translate-x-1/2 -top-7 z-10"
          aria-label="SOS"
          onClick={() => haptic(20)}
        >
          <motion.div
            whileTap={{ scale: 0.92 }}
            className="w-[62px] h-[62px] rounded-full grid place-items-center glow-red border-4 border-[#05080f]"
            style={{
              background:
                "radial-gradient(circle at 30% 30%, #ff8a8a, #ff2d2d 55%, #6a0000)",
            }}
          >
            <Siren className="w-7 h-7 text-white" strokeWidth={2.4} />
          </motion.div>
        </Link>

        <nav className="glass-strong rounded-full h-[68px] px-2 flex items-center justify-between shadow-2xl border-white/10">
          {tabs.slice(0, 2).map((t) => (
            <NavItem key={t.to} to={t.to} label={t.label} Icon={t.icon} active={pathname === t.to} />
          ))}
          <div className="w-16" aria-hidden />
          {tabs.slice(2).map((t) => (
            <NavItem
              key={t.to}
              to={t.to}
              label={t.label}
              Icon={t.icon}
              active={pathname === t.to}
              badge={t.to === "/alerts" ? critical : undefined}
            />
          ))}
        </nav>
      </div>
    </div>
  );
}

function NavItem({
  to,
  label,
  Icon,
  active,
  badge,
}: {
  to: string;
  label: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  active: boolean;
  badge?: number;
}) {
  return (
    <Link
      to={to}
      onClick={() => haptic(8)}
      className="relative flex flex-col items-center gap-0.5 px-2 py-1 min-w-[62px]"
    >
      <div className="relative">
        <Icon
          className={`w-[22px] h-[22px] transition-colors ${active ? "text-bk-gold" : "text-white/75"}`}
          strokeWidth={active ? 2.2 : 1.8}
        />
        {badge != null && badge > 0 && (
          <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-bk-red text-white text-[9.5px] font-bold grid place-items-center tabular-nums">
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </div>
      <span
        className={`text-[10.5px] tracking-wide ${active ? "text-white" : "text-white/65"}`}
      >
        {label}
      </span>
      {active && (
        <motion.span
          layoutId="bknav-underline"
          className="absolute -bottom-0.5 w-6 h-[3px] rounded-full bg-bk-gold shadow-[0_0_10px_var(--bk-gold)]"
        />
      )}
    </Link>
  );
}
