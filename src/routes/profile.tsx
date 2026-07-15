import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Languages,
  Bell,
  MapPin,
  Shield,
  Star,
  Ruler,
  Sparkles,
  ChevronRight,
  Download,
  LogOut,
  PlayCircle,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/lib/bk/auth";
import { BrandMark } from "@/components/brand/BrandMark";
import i18n from "@/lib/bk/i18n";
import { resetTutorial } from "@/components/tutorial/Tutorial";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — BASTION-KERN™" },
      {
        name: "description",
        content: "Manage your identity, language, alerts, units, favorites and offline maps.",
      },
      { property: "og:title", content: "Profile — BASTION-KERN™" },
      {
        property: "og:description",
        content: "Personalize your intelligence experience.",
      },
    ],
  }),
  component: ProfilePage,
});

const LANGS: Array<[string, string]> = [
  ["en", "English"],
  ["es", "Español"],
  ["fr", "Français"],
  ["de", "Deutsch"],
  ["it", "Italiano"],
  ["pt", "Português"],
  ["ja", "日本語"],
];

function ProfilePage() {
  const { user, signOut, init } = useAuth();
  const nav = useNavigate();
  const [lang, setLang] = useState<string>("en");

  useEffect(() => {
    init();
    if (typeof window !== "undefined") setLang(i18n.language?.slice(0, 2) ?? "en");
  }, [init]);

  const changeLang = (l: string) => {
    setLang(l);
    i18n.changeLanguage(l);
  };

  if (!user) {
    return (
      <main className="mx-auto max-w-md px-4 pt-8 space-y-5 text-center">
        <BrandMark size={80} className="mx-auto" glow />
        <h1 className="text-[22px] font-semibold">Sign in required</h1>
        <p className="text-[13px] text-white/60">
          Create a free account to personalize alerts, save favorites and download offline maps.
        </p>
        <div className="grid grid-cols-2 gap-2 pt-2">
          <Link to="/auth/sign-in" className="h-11 rounded-full grid place-items-center border border-white/15 bg-white/6 text-[13.5px]">
            Sign in
          </Link>
          <Link to="/auth/sign-up" className="h-11 rounded-full grid place-items-center bg-bk-gold text-black text-[13.5px] font-semibold">
            Create account
          </Link>
        </div>
      </main>
    );
  }

  const initials = user.name
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="mx-auto max-w-md px-4 pt-4 space-y-5">
      <header className="pt-2 flex items-center gap-3">
        <div
          className="w-14 h-14 rounded-full grid place-items-center text-[19px] font-semibold"
          style={{ background: "linear-gradient(135deg, var(--bk-gold), var(--bk-brand))" }}
        >
          {initials}
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-bk-gold">
            Operator
          </div>
          <div className="text-[19px] font-semibold leading-tight">{user.name}</div>
          <div className="text-[12px] text-white/55 capitalize">
            {user.plan === "free" ? "Free tier" : `${user.plan}™`}
          </div>
        </div>
      </header>

      <section className="rounded-2xl glass p-4">
        <div className="flex items-center gap-2 mb-3">
          <Languages className="w-4 h-4 text-bk-gold" />
          <div className="text-[12px] uppercase tracking-[0.16em] text-white/70">
            Language
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LANGS.map(([code, label]) => (
            <button
              key={code}
              onClick={() => changeLang(code)}
              className={`px-3 py-1.5 rounded-full text-[12px] border ${
                lang === code
                  ? "bg-bk-gold/20 border-bk-gold/50 text-white"
                  : "bg-white/5 border-white/10 text-white/70"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl glass overflow-hidden">
        <Row icon={<Bell className="w-4 h-4 text-bk-amber" />} label="Notifications" hint="Push, sound, quiet hours" onClick={() => Notification.requestPermission?.()} />
        <Row icon={<MapPin className="w-4 h-4 text-bk-cyan" />} label="Saved locations" hint="0 zones" />
        <Row icon={<Star className="w-4 h-4 text-bk-gold" />} label="Favorites" hint="0 events" />
        <Row icon={<Ruler className="w-4 h-4 text-bk-teal" />} label="Units" hint="Metric · Celsius" />
        <Row icon={<Download className="w-4 h-4 text-bk-gold" />} label="Offline maps" hint="Download regions" onClick={() => nav({ to: "/offline" })} />
        <Row icon={<Shield className="w-4 h-4 text-bk-green" />} label="Privacy & data" hint="Location off-device" />
        <Row icon={<PlayCircle className="w-4 h-4 text-bk-gold" />} label="Replay tutorial" hint="Interactive walkthrough" onClick={() => { resetTutorial(); window.dispatchEvent(new CustomEvent("bk:tutorial-open")); }} />
        <Row icon={<Sparkles className="w-4 h-4 text-bk-gold" />} label="AI preferences" hint="Concise briefings" last />
      </section>

      <button
        onClick={async () => { await signOut(); nav({ to: "/" }); }}
        className="w-full rounded-2xl glass py-3.5 flex items-center justify-center gap-2 text-[13.5px] text-bk-red"
      >
        <LogOut className="w-4 h-4" />
        Sign out
      </button>

      <p className="text-center text-[11px] text-white/40 pt-2 pb-4">
        BASTION-KERN™ · OFFENTLOGSPOT™ · v1.0
      </p>
    </main>
  );
}

function Row({
  icon,
  label,
  hint,
  last,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  hint: string;
  last?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-white/[0.05] ${
        last ? "" : "border-b border-white/8"
      }`}
    >
      <div className="w-9 h-9 rounded-lg grid place-items-center bg-white/5 border border-white/10">
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-[14px] font-medium">{label}</div>
        <div className="text-[11.5px] text-white/50">{hint}</div>
      </div>
      <ChevronRight className="w-4 h-4 text-white/40" />
    </button>
  );
}
