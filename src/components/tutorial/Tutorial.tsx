import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";

const KEY = "bk_tutorial_done_v1";

interface Step {
  title: string;
  body: string;
  visual: React.ReactNode;
}

const STEPS: Step[] = [
  {
    title: "Welcome to BASTION-KERN™",
    body: "A single interface for planet-wide situational awareness. Live events, weather, satellites, verified news — one dashboard.",
    visual: (
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 180 }}
        className="flex items-center justify-center py-6"
      >
        <BrandMark size={120} glow />
      </motion.div>
    ),
  },
  {
    title: "The Bottom Sheet",
    body: "Drag the handle up for more detail. Three heights: peek, half, full. Try dragging it — it's your operational console.",
    visual: (
      <div className="mx-auto w-40 h-40 rounded-3xl glass relative overflow-hidden">
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: [100, 20, 100] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-x-0 bottom-0 h-24 glass-strong rounded-t-2xl"
        >
          <div className="grabber mx-auto mt-2" />
          <div className="mt-2 mx-3 h-2 rounded bg-white/12" />
          <div className="mt-1.5 mx-3 h-2 rounded bg-white/8 w-2/3" />
        </motion.div>
      </div>
    ),
  },
  {
    title: "Six modules",
    body: "Swipe left or right on the sheet header to jump between Events, Weather, Satellites, News, SOS and Local intelligence.",
    visual: (
      <div className="flex justify-center gap-2 py-6">
        {["📡", "☁️", "🛰", "📰", "🚨", "📍"].map((e, i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 1.6, delay: i * 0.1, repeat: Infinity }}
            className="w-10 h-10 rounded-xl glass grid place-items-center text-lg"
          >
            {e}
          </motion.div>
        ))}
      </div>
    ),
  },
  {
    title: "Intel Panel — Real Globe",
    body: "A real 3D globe with live event markers. Toggle to tactical 2D, plot OSRM safe routes, measure geodesic distances.",
    visual: (
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        className="mx-auto w-32 h-32 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, #2f6fd8, #0b3a72 60%, #050b1a), conic-gradient(from 0deg, transparent 88%, rgba(212,166,42,0.6))",
          boxShadow: "0 0 40px -4px rgba(47,111,216,0.6)",
        }}
      />
    ),
  },
  {
    title: "Emergency SOS",
    body: "The red button in the center of the nav is always one tap away — call, share location, find the nearest safe shelter.",
    visual: (
      <motion.div
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 1.2, repeat: Infinity }}
        className="mx-auto w-24 h-24 rounded-full grid place-items-center glow-red text-4xl"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, #ff8a8a, #ff2d2d 60%, #6a0000)",
        }}
      >
        🚨
      </motion.div>
    ),
  },
  {
    title: "You're set",
    body: "Membership unlocks AI briefings, offline maps and priority alerts. Welcome to total awareness.",
    visual: (
      <div className="text-center py-6">
        <div className="text-[13px] uppercase tracking-[0.22em] text-gradient-gold font-semibold">
          Ready to deploy
        </div>
        <BrandMark size={80} className="mx-auto mt-3" glow />
      </div>
    ),
  },
];

export function Tutorial({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!open) setI(0);
  }, [open]);

  const finish = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-md grid place-items-center p-4"
          onClick={finish}
        >
          <motion.div
            initial={{ scale: 0.9, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong rounded-3xl max-w-md w-full p-6 relative overflow-hidden"
          >
            <button
              onClick={finish}
              className="absolute top-4 right-4 w-8 h-8 rounded-full grid place-items-center bg-white/10 hover:bg-white/15"
              aria-label="Skip tutorial"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-[10.5px] uppercase tracking-[0.22em] text-bk-gold">
              Step {i + 1} of {STEPS.length}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25 }}
              >
                <div className="min-h-[190px] flex items-center justify-center mt-2">
                  {STEPS[i].visual}
                </div>
                <h2 className="text-[22px] font-semibold leading-tight mt-4">
                  {STEPS[i].title}
                </h2>
                <p className="mt-2 text-[14px] text-white/70 leading-relaxed">
                  {STEPS[i].body}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex items-center gap-1.5">
              {STEPS.map((_, j) => (
                <div
                  key={j}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    j <= i ? "bg-bk-gold" : "bg-white/12"
                  }`}
                />
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between gap-2">
              <button
                onClick={() => setI((v) => Math.max(0, v - 1))}
                disabled={i === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[13px] bg-white/8 border border-white/12 disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              {i < STEPS.length - 1 ? (
                <button
                  onClick={() => setI((v) => v + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-medium bg-bk-gold text-black"
                >
                  Next <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={finish}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-medium bg-bk-gold text-black"
                >
                  Enter BASTION-KERN
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function shouldShowTutorial(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(KEY) !== "1";
  } catch {
    return false;
  }
}

export function resetTutorial() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
