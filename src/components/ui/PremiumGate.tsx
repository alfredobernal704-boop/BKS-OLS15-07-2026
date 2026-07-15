import { Link } from "@tanstack/react-router";
import { Lock, Crown, Check } from "lucide-react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface Props {
  locked?: boolean;
  feature: string;
  tier?: "Guardian™" | "Sentinel™" | "Operator™" | "Commander™";
  perks?: string[];
  children: ReactNode;
}

export function PremiumGate({
  locked = true,
  feature,
  tier = "Sentinel™",
  perks = ["Unlimited access", "Real-time updates", "Priority support"],
  children,
}: Props) {
  if (!locked) return <>{children}</>;
  return (
    <div className="relative rounded-3xl overflow-hidden">
      <div
        className="pointer-events-none select-none blur-[6px] scale-[1.02] opacity-70"
        aria-hidden
      >
        {children}
      </div>
      <div className="absolute inset-0 grid place-items-center bg-black/55 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="max-w-[320px] w-full rounded-2xl border border-bk-gold/40 bg-bk-surface/85 backdrop-blur-xl p-4 shadow-2xl glow-gold"
        >
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl grid place-items-center bg-bk-gold/15 border border-bk-gold/40">
              <Lock className="w-4.5 h-4.5 text-bk-gold" />
            </div>
            <div>
              <div className="text-[10.5px] uppercase tracking-[0.18em] text-bk-gold">
                Premium
              </div>
              <div className="text-[14.5px] font-semibold leading-tight">
                {feature}
              </div>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5">
            {perks.map((p) => (
              <li key={p} className="flex items-center gap-2 text-[12.5px] text-white/85">
                <Check className="w-3.5 h-3.5 text-bk-green" /> {p}
              </li>
            ))}
          </ul>
          <Link
            to="/membership"
            className="mt-4 flex items-center justify-center gap-1.5 rounded-full bg-bk-gold text-black text-[13px] font-medium px-4 py-2.5"
          >
            <Crown className="w-4 h-4" /> Unlock with {tier}
          </Link>
          <Link
            to="/membership"
            className="mt-2 block text-center text-[11.5px] text-white/55"
          >
            Compare all plans
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
