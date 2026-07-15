import { createFileRoute, Link } from "@tanstack/react-router";
import { Phone, Hospital, Shield, MapPin, ArrowLeft, Bell, Radio } from "lucide-react";
import { SOSButton } from "@/components/sos/SOSButton";
import { useState } from "react";
import { playSound } from "@/lib/bk/sound";

export const Route = createFileRoute("/sos")({
  head: () => ({
    meta: [
      { title: "SOS — BASTION-KERN™" },
      {
        name: "description",
        content:
          "Emergency response center. One tap to reach help, share your location and find safe routes.",
      },
      { property: "og:title", content: "SOS — BASTION-KERN™" },
      { property: "og:description", content: "One tap to safety. Live emergency response." },
    ],
  }),
  component: SOSPage,
});

function SOSPage() {
  const [drill, setDrill] = useState(false);

  return (
    <main className="mx-auto max-w-md px-4 pt-4 pb-16 space-y-5 min-h-screen">
      <header className="flex items-center gap-3 pt-2">
        <Link to="/" className="w-9 h-9 rounded-full glass grid place-items-center">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1">
          <div className="text-[11px] uppercase tracking-[0.22em] text-bk-red">
            Emergency Response
          </div>
          <h1 className="text-[22px] font-semibold leading-tight">SOS Center</h1>
        </div>
        <button
          onClick={() => setDrill((d) => !d)}
          className={`text-[11px] px-3 py-1.5 rounded-full border transition-colors ${
            drill ? "bg-bk-amber text-black border-bk-amber" : "bg-white/5 border-white/10 text-white/75"
          }`}
        >
          {drill ? "Drill ON" : "Drill mode"}
        </button>
      </header>

      <div className={`rounded-3xl p-6 border text-center ${drill ? "border-bk-amber/40 bg-bk-amber/8" : "border-bk-red/25 bg-bk-red/8"}`}>
        <SOSButton drillMode={drill} />
        <p className="mt-5 text-[13px] text-white/80">
          {drill
            ? "Drill mode plays alerts locally without calling emergency services."
            : "Hold to arm. 5s cancelable countdown before signal fires."}
        </p>
      </div>

      <section className="grid grid-cols-2 gap-2.5">
        <QuickAction icon={<Phone className="w-5 h-5 text-bk-red" />} label="Call 911" hint="Emergency line" href="tel:911" />
        <QuickAction icon={<Hospital className="w-5 h-5 text-bk-green" />} label="Nearest Hospital" hint="2.4 km · 4 min" />
        <QuickAction icon={<Shield className="w-5 h-5 text-bk-violet" />} label="Police Station" hint="1.7 km" />
        <QuickAction icon={<MapPin className="w-5 h-5 text-bk-cyan" />} label="Safe Shelter" hint="900 m" />
      </section>

      <section className="rounded-2xl glass p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-bk-gold" />
          <div className="text-[13px] font-medium">Alerts & sound</div>
        </div>
        <button
          onClick={() => playSound("alert")}
          className="w-full flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-3.5 py-3 text-left"
        >
          <div>
            <div className="text-[13px] font-medium">Test seismic alert tone</div>
            <div className="text-[11.5px] text-white/55">3-pulse ascending ping</div>
          </div>
          <Radio className="w-4 h-4 text-bk-amber" />
        </button>
        <button
          onClick={() => playSound("siren")}
          className="w-full flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-3.5 py-3 text-left"
        >
          <div>
            <div className="text-[13px] font-medium">Test SOS siren</div>
            <div className="text-[11.5px] text-white/55">4 second synthesized wail</div>
          </div>
          <Radio className="w-4 h-4 text-bk-red" />
        </button>
      </section>

      <section className="rounded-2xl glass p-4">
        <div className="text-[11px] uppercase tracking-[0.18em] text-white/55 mb-2">Live area</div>
        <ul className="space-y-2 text-[13px]">
          <li className="flex justify-between"><span>No active civil alerts</span><span className="text-bk-green">OK</span></li>
          <li className="flex justify-between"><span>Light rain nearby</span><span className="text-bk-amber">Watch</span></li>
          <li className="flex justify-between"><span>Traffic congestion</span><span className="text-bk-amber">Moderate</span></li>
        </ul>
      </section>
    </main>
  );
}

function QuickAction({
  icon,
  label,
  hint,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  hint: string;
  href?: string;
}) {
  const Content = (
    <>
      <div className="w-11 h-11 rounded-xl grid place-items-center bg-white/6 border border-white/10">{icon}</div>
      <div>
        <div className="text-[13.5px] font-medium">{label}</div>
        <div className="text-[11.5px] text-white/55">{hint}</div>
      </div>
    </>
  );
  return href ? (
    <a href={href} className="rounded-2xl glass p-4 flex items-center gap-3 text-left hover:bg-white/[0.06]">
      {Content}
    </a>
  ) : (
    <button className="rounded-2xl glass p-4 flex items-center gap-3 text-left hover:bg-white/[0.06]">
      {Content}
    </button>
  );
}
