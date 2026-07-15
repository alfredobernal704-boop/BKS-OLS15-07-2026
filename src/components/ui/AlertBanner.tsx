"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { subscribeQuakes, startQuakeWatcher, type Quake } from "@/lib/bk/quake-watcher";
import { useGeolocation } from "@/lib/bk/location";
import { configureQuakeWatcher } from "@/lib/bk/quake-watcher";

interface Item {
  id: string;
  title: string;
  detail: string;
  href?: string;
}

export function AlertBanner() {
  const [item, setItem] = useState<Item | null>(null);
  const { pos } = useGeolocation(false);

  useEffect(() => {
    startQuakeWatcher();
  }, []);

  useEffect(() => {
    if (pos) configureQuakeWatcher({ userLoc: { lat: pos.lat, lng: pos.lng } });
  }, [pos]);

  useEffect(() => {
    const off = subscribeQuakes((q: Quake, dist) => {
      setItem({
        id: q.id,
        title: `M${q.mag.toFixed(1)} — ${q.place}`,
        detail: dist ? `${Math.round(dist)} km from you · depth ${Math.round(q.depth)} km` : `Depth ${Math.round(q.depth)} km`,
        href: q.url,
      });
      setTimeout(() => setItem(null), 10_000);
    });
    return () => {
      off();
    };
  }, []);

  return (
    <div className="fixed top-0 inset-x-0 z-[60] pointer-events-none pt-[env(safe-area-inset-top)]">
      <AnimatePresence>
        {item && (
          <motion.div
            key={item.id}
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="mx-auto mt-2 max-w-md px-3 pointer-events-auto"
          >
            <a
              href={item.href ?? "#"}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-3 rounded-2xl border border-bk-red/40 bg-bk-red/15 backdrop-blur-xl p-3 shadow-2xl"
            >
              <div className="w-9 h-9 rounded-lg grid place-items-center bg-bk-red/30 border border-bk-red/50 shrink-0">
                <AlertTriangle className="w-4.5 h-4.5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10.5px] uppercase tracking-[0.18em] text-bk-red">
                  Seismic alert
                </div>
                <div className="text-[13.5px] font-semibold truncate">{item.title}</div>
                <div className="text-[11.5px] text-white/70 truncate">{item.detail}</div>
              </div>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setItem(null);
                }}
                className="w-7 h-7 rounded-full grid place-items-center bg-white/10"
                aria-label="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
