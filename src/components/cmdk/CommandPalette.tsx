import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Globe2,
  Crown,
  User,
  Siren,
  Ruler,
  Route as RouteIcon,
  Download,
  Bell,
  Sparkles,
  Languages,
  Search,
} from "lucide-react";
import i18n from "@/lib/bk/i18n";

interface Action {
  id: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  keywords?: string;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const nav = useNavigate();
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!open) setQ("");
  }, [open]);

  const go = (to: string) => {
    onClose();
    nav({ to: to as any });
  };

  const actions: Action[] = [
    { id: "home", label: "Home", icon: Home, run: () => go("/") },
    { id: "intel", label: "Intel Panel", hint: "Globe / map", icon: Globe2, run: () => go("/intel") },
    { id: "sos", label: "SOS Emergency Center", icon: Siren, run: () => go("/sos") },
    { id: "membership", label: "Membership", icon: Crown, run: () => go("/membership") },
    { id: "profile", label: "Profile", icon: User, run: () => go("/profile") },
    { id: "offline", label: "Offline Maps", hint: "Download regions", icon: Download, run: () => go("/offline") },
    { id: "signin", label: "Sign in", icon: User, run: () => go("/auth/sign-in") },
    { id: "signup", label: "Create account", icon: User, run: () => go("/auth/sign-up") },
    { id: "measure", label: "Enable measurement", hint: "Geodesic distance", icon: Ruler, run: () => { window.dispatchEvent(new CustomEvent("bk:measure-toggle")); onClose(); } },
    { id: "route", label: "Plot a safe route", icon: RouteIcon, run: () => { window.dispatchEvent(new CustomEvent("bk:route-open")); onClose(); } },
    { id: "alert-en", label: "Enable local notifications", icon: Bell, run: async () => { try { await Notification.requestPermission(); } catch {} onClose(); } },
    { id: "brief", label: "AI Daily Brief", icon: Sparkles, run: () => go("/") },
    { id: "lang-en", label: "Language: English", icon: Languages, run: () => { i18n.changeLanguage("en"); onClose(); } },
    { id: "lang-es", label: "Idioma: Español", icon: Languages, run: () => { i18n.changeLanguage("es"); onClose(); } },
  ];

  const filtered = q
    ? actions.filter((a) => (a.label + " " + (a.hint ?? "") + " " + (a.keywords ?? "")).toLowerCase().includes(q.toLowerCase()))
    : actions;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!open) window.dispatchEvent(new CustomEvent("bk:cmd-open"));
        else onClose();
      }
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm p-4 flex items-start justify-center pt-24"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong rounded-2xl w-full max-w-md overflow-hidden"
          >
            <div className="flex items-center gap-2 px-3 h-12 border-b border-white/8">
              <Search className="w-4 h-4 text-white/50" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search actions, pages, languages…"
                className="flex-1 bg-transparent outline-none text-[14px] placeholder:text-white/40"
              />
              <kbd className="text-[10.5px] px-1.5 py-0.5 rounded bg-white/10 text-white/60">ESC</kbd>
            </div>
            <div className="max-h-[50vh] overflow-y-auto no-scrollbar py-1">
              {filtered.map((a) => {
                const I = a.icon;
                return (
                  <button
                    key={a.id}
                    onClick={a.run}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left hover:bg-white/[0.06]"
                  >
                    <I className="w-4 h-4 text-white/70" />
                    <div className="flex-1">
                      <div className="text-[13.5px]">{a.label}</div>
                      {a.hint && <div className="text-[11px] text-white/45">{a.hint}</div>}
                    </div>
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <div className="px-4 py-6 text-center text-sm text-white/50">
                  No matches for "{q}"
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function useCommandPalette() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener("bk:cmd-open", on);
    return () => window.removeEventListener("bk:cmd-open", on);
  }, []);
  return { open, setOpen };
}
