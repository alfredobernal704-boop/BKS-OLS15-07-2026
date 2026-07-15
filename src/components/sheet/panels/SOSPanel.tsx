import type { SheetState } from "@/lib/bk/store";
import { Link } from "@tanstack/react-router";
import { Phone, Hospital, Shield, HelpingHand, Route as RouteIcon, ArrowRight } from "lucide-react";
import { SOSButton } from "@/components/sos/SOSButton";

const contacts = [
  { label: "Call 911", number: "Emergency line", icon: Phone, href: "tel:911" },
  { label: "Hospital", number: "Nearest ER", icon: Hospital, href: "tel:911" },
  { label: "Police", number: "Report", icon: Shield, href: "tel:911" },
  { label: "Support", number: "Volunteer", icon: HelpingHand, href: "#" },
];

export function SOSPanel({ state }: { state: SheetState }) {
  return (
    <div className="space-y-4 pt-1">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-bk-red">
          Emergency Response
        </div>
        <h2 className="text-[19px] font-semibold">One tap to safety.</h2>
        <div className="mt-0.5 text-[12px] text-white/60">
          Hold the button 2s to arm. 5s cancelable countdown before signal fires.
        </div>
      </div>

      {state !== "min" && (
        <div className="rounded-3xl border border-bk-red/25 bg-bk-red/8 p-5 grid place-items-center">
          <SOSButton />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        {contacts.map((c) => {
          const Icon = c.icon;
          return (
            <a
              key={c.label}
              href={c.href}
              className="rounded-2xl border border-white/8 bg-white/[0.035] p-3.5 flex items-center gap-3 text-left hover:bg-white/[0.07]"
            >
              <div className="w-10 h-10 rounded-xl grid place-items-center bg-bk-red/15 border border-bk-red/30">
                <Icon className="w-5 h-5 text-bk-red" />
              </div>
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium truncate">{c.label}</div>
                <div className="text-[11.5px] text-white/55 truncate">{c.number}</div>
              </div>
            </a>
          );
        })}
      </div>

      {state === "full" && (
        <div className="rounded-2xl border border-white/8 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 mb-2">
            <RouteIcon className="w-4 h-4 text-bk-green" />
            <div className="text-[11px] uppercase tracking-[0.18em] text-white/55">
              Safe routes nearby
            </div>
          </div>
          <ul className="space-y-2 text-[13px]">
            <li className="flex justify-between"><span>Hospital General</span><span className="text-white/50 tabular-nums">2.4 km</span></li>
            <li className="flex justify-between"><span>Community shelter</span><span className="text-white/50 tabular-nums">1.8 km</span></li>
            <li className="flex justify-between"><span>Fire station</span><span className="text-white/50 tabular-nums">3.1 km</span></li>
          </ul>
        </div>
      )}

      <Link
        to="/sos"
        className="flex items-center justify-between rounded-2xl glass p-3.5"
      >
        <div>
          <div className="text-[13px] font-medium">Full SOS Center</div>
          <div className="text-[11.5px] text-white/55">Contacts, drills, safe routes</div>
        </div>
        <ArrowRight className="w-4 h-4 text-bk-gold" />
      </Link>
    </div>
  );
}
