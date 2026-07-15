"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Siren, X } from "lucide-react";
import { haptic, HAPTICS } from "@/lib/ui/motion";
import { playSound } from "@/lib/bk/sound";
import { toast } from "sonner";
import { useGeolocation } from "@/lib/bk/location";

interface Props {
  drillMode?: boolean;
  onTrigger?: () => void;
}

/** Long-press (2s) → 5s cancelable countdown → siren + tel + clipboard + haptic */
export function SOSButton({ drillMode = false, onTrigger }: Props) {
  const [pressing, setPressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef(0);
  const { pos } = useGeolocation(false);

  const HOLD_MS = 2000;

  const trigger = useCallback(() => {
    setCountdown(5);
  }, []);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      // Fire
      playSound("siren");
      haptic(HAPTICS.sos);
      const coords = pos ? `${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}` : "unknown";
      const msg = `${drillMode ? "[DRILL] " : ""}SOS · BASTION-KERN · ${new Date().toISOString()} · ${coords}`;
      navigator.clipboard?.writeText(msg).catch(() => undefined);
      if (!drillMode) {
        try {
          window.location.href = "tel:911";
        } catch {
          /* silent */
        }
      }
      toast(drillMode ? "Drill complete" : "SOS sent", {
        description: drillMode
          ? "Simulated alert broadcast. No calls were placed."
          : "Emergency signal broadcast. Location copied.",
      });
      onTrigger?.();
      return;
    }
    const t = setTimeout(() => setCountdown((c) => (c ?? 1) - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, drillMode, pos, onTrigger]);

  const startPress = () => {
    setPressing(true);
    setProgress(0);
    startRef.current = performance.now();
    haptic(HAPTICS.tap);
    const loop = () => {
      const p = Math.min(1, (performance.now() - startRef.current) / HOLD_MS);
      setProgress(p);
      if (p >= 1) {
        setPressing(false);
        haptic(HAPTICS.impact);
        trigger();
        return;
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };
  const endPress = () => {
    setPressing(false);
    setProgress(0);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  };

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const size = 176;
  const stroke = 8;
  const r = size / 2 - stroke;
  const C = 2 * Math.PI * r;

  return (
    <div className="relative grid place-items-center">
      <motion.button
        onPointerDown={startPress}
        onPointerUp={endPress}
        onPointerLeave={endPress}
        onPointerCancel={endPress}
        whileTap={{ scale: 0.97 }}
        className="relative rounded-full grid place-items-center glow-red select-none"
        style={{
          width: size,
          height: size,
          background:
            "radial-gradient(circle at 30% 30%, #ff8a8a, #ff2d2d 55%, #6a0000)",
        }}
        aria-label="Hold to send SOS"
      >
        <svg width={size} height={size} className="absolute inset-0 -rotate-90 pointer-events-none">
          <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(0,0,0,0.25)" strokeWidth={stroke} fill="none" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="white"
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
            style={{ transition: pressing ? "none" : "stroke-dashoffset 0.2s" }}
          />
        </svg>
        <div className="text-center">
          <Siren className="w-12 h-12 mx-auto text-white" strokeWidth={2.2} />
          <div className="mt-1 text-[14px] font-semibold text-white tracking-[0.2em]">
            {drillMode ? "DRILL" : "SOS"}
          </div>
          <div className="mt-0.5 text-[10.5px] text-white/85 tracking-wide">
            hold 2s
          </div>
        </div>
      </motion.button>

      <AnimatePresence>
        {countdown !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-bk-red/95 backdrop-blur-md grid place-items-center px-6"
          >
            <div className="text-center">
              <div className="text-[11px] uppercase tracking-[0.3em] text-white/85">
                {drillMode ? "Drill · sending in" : "Sending SOS in"}
              </div>
              <div className="text-[140px] font-bold leading-none tabular-nums text-white">
                {countdown}
              </div>
              <button
                onClick={() => setCountdown(null)}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-white text-bk-red font-semibold px-5 py-3"
              >
                <X className="w-4 h-4" /> Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
