import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  Lock,
  X,
  CreditCard,
  Loader2,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { useAuth, type Plan } from "@/lib/bk/auth";
import { BrandMark } from "@/components/brand/BrandMark";

const PLANS: Record<string, { name: string; monthly: number; features: string[] }> = {
  guardian: { name: "Guardian™", monthly: 14.99, features: ["Everything in Free", "Real-time data layers", "Priority S.O.S", "Risk prediction"] },
  sentinel: { name: "Sentinel™", monthly: 29.99, features: ["Everything in Guardian™", "Geo-tracking", "AI classification", "Sensor layers", "Advanced alerts"] },
  commander: { name: "Commander™", monthly: 49.99, features: ["Everything in Sentinel™", "Live feeds", "Encrypted comms", "Full geospatial", "Team collaboration"] },
  operator: { name: "Operator™", monthly: 0, features: ["Smart Map access", "Basic alerts", "S.O.S routing", "Community reports"] },
};

export const Route = createFileRoute("/membership_/checkout/$plan")({
  head: ({ params }) => {
    const p = PLANS[params.plan] ?? PLANS.guardian;
    return {
      meta: [
        { title: `Checkout ${p.name} — BASTION-KERN™` },
        { name: "description", content: `Secure checkout for the ${p.name} plan.` },
        { property: "og:title", content: `Checkout ${p.name} — BASTION-KERN™` },
        { property: "og:description", content: "Secure checkout with 256-bit encryption." },
      ],
    };
  },
  validateSearch: (search) => z.object({ billing: z.enum(["monthly", "yearly"]).optional() }).parse(search),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { plan } = Route.useParams();
  const search = Route.useSearch();
  const nav = useNavigate();
  const { user, updateUser } = useAuth();
  const info = PLANS[plan] ?? PLANS.guardian;
  const [billing, setBilling] = useState<"monthly" | "yearly">(search.billing ?? "monthly");
  const price = billing === "yearly" ? info.monthly * 12 * 0.8 : info.monthly;
  const priceStr = `€${price.toFixed(2)}`;

  const [email, setEmail] = useState(user?.email ?? "");
  const [name, setName] = useState(user?.name ?? "");
  const [card, setCard] = useState("4242 4242 4242 4242");
  const [exp, setExp] = useState("12/27");
  const [cvc, setCvc] = useState("123");

  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const pay = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    await new Promise((r) => setTimeout(r, 1400));
    if (user) {
      await updateUser({ plan: plan as Plan, billing });
    }
    setBusy(false);
    setDone(true);
  };

  if (done) {
    return (
      <main className="min-h-screen grid place-items-center px-4">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-strong rounded-3xl p-8 text-center max-w-sm">
          <CheckCircle2 className="w-14 h-14 mx-auto text-bk-green" />
          <h1 className="mt-3 text-[22px] font-semibold">Welcome to {info.name}</h1>
          <p className="text-[13px] text-white/60 mt-1">Your intelligence tier is now active.</p>
          <button onClick={() => nav({ to: "/" })} className="mt-5 w-full h-11 rounded-full bg-bk-gold text-black font-semibold text-[13.5px]">
            Enter Mission Control
          </button>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black">
      <div className="mx-auto max-w-md p-5 pb-24">
        <div className="flex items-center justify-between">
          <BrandMark size={28} />
          <button onClick={() => nav({ to: "/membership" })} aria-label="Close" className="w-8 h-8 rounded-full grid place-items-center bg-white/8">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6">
          <div className="text-[11.5px] uppercase tracking-[0.22em] text-bk-gold">Secure Checkout</div>
          <h1 className="mt-1 text-[30px] font-bold leading-none">Plan {info.name.replace("™", "")}</h1>
          <div className="mt-1.5 text-[15px] text-white/70">
            {priceStr} / {billing === "yearly" ? "year" : "month"}
          </div>
        </div>

        <div className="mt-4 inline-flex rounded-full bg-white/6 p-1 text-[12px]">
          {(["monthly", "yearly"] as const).map((b) => (
            <button
              key={b}
              onClick={() => setBilling(b)}
              className={`px-3 py-1.5 rounded-full ${billing === b ? "bg-bk-gold text-black font-medium" : "text-white/60"}`}
            >
              {b === "monthly" ? "Monthly" : "Yearly (SAVE 20%)"}
            </button>
          ))}
        </div>

        <form onSubmit={pay} className="mt-6 space-y-4">
          <CkField label="Email">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com" className="w-full bg-transparent outline-none placeholder:text-white/40" />
          </CkField>
          <CkField label="Full name">
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
              className="w-full bg-transparent outline-none placeholder:text-white/40" />
          </CkField>
          <CkField label="Card number" icon={<CreditCard className="w-4 h-4 text-white/50" />}>
            <input value={card} onChange={(e) => setCard(e.target.value)} inputMode="numeric"
              className="w-full bg-transparent outline-none tabular-nums" />
          </CkField>
          <div className="grid grid-cols-2 gap-3">
            <CkField label="MM/YY">
              <input value={exp} onChange={(e) => setExp(e.target.value)} className="w-full bg-transparent outline-none tabular-nums" />
            </CkField>
            <CkField label="CVC">
              <input value={cvc} onChange={(e) => setCvc(e.target.value)} inputMode="numeric" className="w-full bg-transparent outline-none tabular-nums" />
            </CkField>
          </div>

          <div className="flex gap-2 flex-wrap py-2">
            {["VISA", "MC", "AMEX", "Pay", "G Pay", "PayPal"].map((p) => (
              <div key={p} className="px-2.5 py-1 rounded-full bg-white/8 text-[11.5px] text-white/75">{p}</div>
            ))}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full h-14 rounded-full bg-bk-gold text-black text-[15px] font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lock className="w-4 h-4" />}
            Pay {priceStr}
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[11.5px] text-white/45">
            <ShieldCheck className="w-3.5 h-3.5" />
            256-bit encrypted payment · We never store card data
          </div>
        </form>
      </div>
    </main>
  );
}

function CkField({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11.5px] text-white/60 mb-1.5">{label}</div>
      <div className="flex items-center gap-2 h-12 px-4 rounded-full border border-white/12 bg-white/[0.025]">
        {icon}
        {children}
      </div>
    </div>
  );
}
