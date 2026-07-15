import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Crown, Sparkles, Shield, Award, Briefcase, Compass } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";

export const Route = createFileRoute("/membership")({
  head: () => ({
    meta: [
      { title: "Membership — BASTION-KERN™" },
      {
        name: "description",
        content:
          "Choose the intelligence tier that fits your mission. Operator, Guardian, Sentinel, Commander and Enterprise plans.",
      },
      { property: "og:title", content: "Membership — BASTION-KERN™" },
      {
        property: "og:description",
        content: "Six tiers of situational awareness.",
      },
    ],
  }),
  component: MembershipPage,
});

const PLANS = [
  {
    slug: "operator",
    name: "Operator™",
    price: 0,
    tag: "Essential tools",
    icon: Compass,
    features: ["Smart Map access", "Basic alerts", "S.O.S routing", "Community reports"],
  },
  {
    slug: "guardian",
    name: "Guardian™",
    price: 14.99,
    tag: "For individuals",
    icon: Shield,
    features: ["Everything in Operator", "Real-time data layers", "Priority S.O.S", "Risk prediction"],
  },
  {
    slug: "sentinel",
    name: "Sentinel™",
    price: 29.99,
    tag: "Most popular",
    featured: true,
    icon: Crown,
    features: ["Everything in Guardian", "Geo-tracking", "AI classification", "Sensor layers", "Advanced alerts"],
  },
  {
    slug: "commander",
    name: "Commander™",
    price: 49.99,
    tag: "For enterprise",
    icon: Briefcase,
    features: ["Everything in Sentinel", "Live feeds", "Encrypted comms", "Full geospatial", "Team collaboration"],
  },
  {
    slug: "enterprise",
    name: "Enterprise™",
    price: null,
    tag: "Premium-grade",
    icon: Award,
    features: ["Unlimited users", "Private infrastructure", "Dedicated support", "Custom integrations", "SLA 99.99%"],
  },
];

function MembershipPage() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  return (
    <main className="mx-auto max-w-md px-4 pt-4 space-y-5">
      <header className="pt-2 text-center">
        <div className="flex justify-center">
          <BrandMark size={40} glow />
        </div>
        <div className="text-[10.5px] uppercase tracking-[0.28em] text-bk-gold mt-3">
          Memberships
        </div>
        <h1 className="text-[28px] font-bold leading-tight mt-1">
          Choose your <span className="text-gradient-gold">membership.</span>
        </h1>
        <p className="text-[13px] text-white/60 mt-1">
          Monthly or annual billing in EUR. Cancel any time.
        </p>

        <div className="mt-4 inline-flex rounded-full bg-white/6 p-1 text-[12px]">
          {(["monthly", "yearly"] as const).map((b) => (
            <button
              key={b}
              onClick={() => setBilling(b)}
              className={`px-3.5 py-1.5 rounded-full flex items-center gap-1.5 ${
                billing === b ? "bg-bk-gold text-black font-medium" : "text-white/60"
              }`}
            >
              {b === "monthly" ? "Monthly" : "Yearly"}
              {b === "yearly" && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-bk-green/25 text-bk-green">
                  SAVE 20%
                </span>
              )}
            </button>
          ))}
        </div>
      </header>

      <div className="space-y-3">
        {PLANS.map((p) => (
          <PlanCard key={p.slug} p={p} billing={billing} />
        ))}
      </div>

      <section
        className="rounded-2xl p-4 border border-bk-gold/25"
        style={{ background: "linear-gradient(160deg, rgba(212,166,42,0.08), transparent)" }}
      >
        <div className="flex items-center gap-2 mb-1.5">
          <Sparkles className="w-3.5 h-3.5 text-bk-gold" />
          <div className="text-[11px] uppercase tracking-[0.18em] text-bk-gold">
            All plans include
          </div>
        </div>
        <ul className="text-[13px] text-white/85 space-y-1">
          <li>· Live global feed powered by NASA, USGS, EONET and GDELT</li>
          <li>· 6-language interface (EN, ES, FR, DE, IT, PT, JA)</li>
          <li>· Offline maps + WCAG AA accessibility + reduced-motion mode</li>
        </ul>
      </section>
    </main>
  );
}

function PlanCard({
  p,
  billing,
}: {
  p: (typeof PLANS)[number];
  billing: "monthly" | "yearly";
}) {
  const Icon = p.icon;
  const price =
    p.price == null
      ? "Custom"
      : billing === "yearly"
      ? `€${(p.price * 12 * 0.8).toFixed(2)}`
      : `€${p.price.toFixed(2)}`;
  const suffix =
    p.price == null ? "Tailored to your needs" : billing === "yearly" ? "/ year" : "/ mo";

  return (
    <div
      className={`rounded-3xl p-5 border relative overflow-hidden ${
        p.featured ? "glow-gold" : ""
      }`}
      style={{
        background: p.featured
          ? "linear-gradient(160deg, rgba(212,166,42,0.14), rgba(212,166,42,0.02))"
          : "rgba(255,255,255,0.02)",
        borderColor: p.featured ? "rgba(212,166,42,0.45)" : "rgba(255,255,255,0.10)",
      }}
    >
      {p.featured && (
        <div className="absolute top-3 right-3 text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-bk-gold text-black font-semibold">
          Most popular
        </div>
      )}
      <div className="flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-xl grid place-items-center"
          style={{
            background: "color-mix(in oklab, var(--bk-gold) 18%, transparent)",
            border: "1px solid color-mix(in oklab, var(--bk-gold) 40%, transparent)",
          }}
        >
          <Icon className="w-5 h-5 text-bk-gold" />
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.16em] text-white/50">{p.tag}</div>
          <div className="text-[19px] font-semibold mt-0.5">{p.name}</div>
        </div>
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <div className="text-[32px] font-bold tabular-nums">{price}</div>
        <div className="text-[12px] text-white/55">{suffix}</div>
      </div>
      {p.price != null && (
        <div className="text-[11.5px] text-white/50 mt-0.5">
          Billed {billing === "yearly" ? "annually" : "monthly"}
        </div>
      )}

      {p.price == null ? (
        <button className="mt-4 w-full h-11 rounded-full border border-white/15 bg-white/6 text-[13.5px] font-medium">
          Contact Sales
        </button>
      ) : (
        <Link
          to="/membership_/checkout/$plan"
          params={{ plan: p.slug }}
          search={{ billing }}
          className={`mt-4 w-full h-11 rounded-full flex items-center justify-center text-[13.5px] font-semibold ${
            p.featured ? "bg-bk-gold text-black" : "border border-white/15 bg-white/6"
          }`}
        >
          {p.price === 0 ? "Get started free" : "Subscribe"}
        </Link>
      )}
      <ul className="mt-4 space-y-1.5 text-[13px] text-white/85">
        {p.features.map((f) => (
          <li key={f} className="flex items-center gap-2">
            <Check className="w-3.5 h-3.5 text-bk-gold" />
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}
