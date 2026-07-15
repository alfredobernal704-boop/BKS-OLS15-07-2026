import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { useAuth } from "@/lib/bk/auth";
import { BrandMark } from "@/components/brand/BrandMark";
import { ArrowLeft, Mail, Lock, Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth/sign-in")({
  head: () => ({
    meta: [
      { title: "Sign in — BASTION-KERN™" },
      { name: "description", content: "Access your BASTION-KERN command center." },
      { property: "og:title", content: "Sign in — BASTION-KERN™" },
      { property: "og:description", content: "One planet. One dashboard. Total awareness." },
    ],
  }),
  validateSearch: (search) => z.object({ redirect: z.string().optional() }).parse(search),
  component: SignInPage,
});

function SignInPage() {
  const nav = useNavigate();
  const { redirect } = useSearch({ from: "/auth/sign-in" });
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signIn(email, password);
      nav({ to: (redirect ?? "/") as any });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-4 pt-4 pb-24 min-h-screen">
      <Link to="/" className="inline-flex items-center gap-1 text-[13px] text-white/60 mt-2">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>
      <div className="mt-6 flex flex-col items-center text-center">
        <BrandMark size={64} glow />
        <div className="mt-3 text-[10.5px] uppercase tracking-[0.28em] text-bk-gold">
          BASTION-KERN™
        </div>
        <h1 className="text-[24px] font-semibold mt-1">Welcome back, Operator</h1>
        <p className="text-[13px] text-white/60 mt-1">Sign in to access your command center.</p>
      </div>

      <form onSubmit={onSubmit} className="mt-7 space-y-3">
        <Field
          icon={<Mail className="w-4 h-4" />}
          type="email"
          placeholder="you@email.com"
          value={email}
          onChange={setEmail}
        />
        <Field
          icon={<Lock className="w-4 h-4" />}
          type="password"
          placeholder="Password"
          value={password}
          onChange={setPassword}
        />
        {error && <div className="text-[12px] text-bk-red">{error}</div>}
        <button
          type="submit"
          disabled={busy}
          className="w-full h-12 rounded-full bg-bk-gold text-black text-[14px] font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />} Sign in
        </button>
      </form>

      <div className="mt-4 flex justify-between text-[12.5px] text-white/60">
        <Link to="/auth/forgot">Forgot password?</Link>
        <Link to="/auth/sign-up" className="text-bk-gold">Create account</Link>
      </div>

      <div className="mt-8">
        <div className="flex items-center gap-3 text-[10.5px] uppercase tracking-widest text-white/40">
          <div className="flex-1 h-px bg-white/8" /> or <div className="flex-1 h-px bg-white/8" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <SocialBtn label="Google" />
          <SocialBtn label="Apple" />
        </div>
        <p className="mt-2 text-center text-[10.5px] text-white/40">
          Social sign-in unlocks with Lovable Cloud.
        </p>
      </div>
    </main>
  );
}

export function Field({
  icon,
  type,
  placeholder,
  value,
  onChange,
}: {
  icon: React.ReactNode;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex items-center gap-2 rounded-2xl border border-white/12 bg-white/[0.03] h-12 px-4">
      <span className="text-white/45">{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className="flex-1 bg-transparent outline-none text-[14px] placeholder:text-white/40"
      />
    </label>
  );
}

function SocialBtn({ label }: { label: string }) {
  return (
    <button
      disabled
      className="h-11 rounded-full border border-white/10 bg-white/[0.03] text-[13px] text-white/50 cursor-not-allowed"
    >
      {label}
    </button>
  );
}
