import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/lib/bk/auth";
import { BrandMark } from "@/components/brand/BrandMark";
import { ArrowLeft, Mail, Lock, User as UserIcon, Loader2 } from "lucide-react";
import { Field } from "./sign-in";

export const Route = createFileRoute("/auth/sign-up")({
  head: () => ({
    meta: [
      { title: "Create account — BASTION-KERN™" },
      { name: "description", content: "Deploy your BASTION-KERN command center in seconds." },
      { property: "og:title", content: "Create account — BASTION-KERN™" },
      { property: "og:description", content: "Total awareness starts here." },
    ],
  }),
  component: SignUpPage,
});

function SignUpPage() {
  const nav = useNavigate();
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setBusy(true);
    try {
      await signUp(email, password, name);
      nav({ to: "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed");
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
          Deploy Command Center
        </div>
        <h1 className="text-[24px] font-semibold mt-1">Create your account</h1>
        <p className="text-[13px] text-white/60 mt-1">Free forever. Upgrade anytime.</p>
      </div>

      <form onSubmit={onSubmit} className="mt-7 space-y-3">
        <Field
          icon={<UserIcon className="w-4 h-4" />}
          type="text"
          placeholder="Full name"
          value={name}
          onChange={setName}
        />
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
          placeholder="Password (6+ chars)"
          value={password}
          onChange={setPassword}
        />
        {error && <div className="text-[12px] text-bk-red">{error}</div>}
        <button
          type="submit"
          disabled={busy}
          className="w-full h-12 rounded-full bg-bk-gold text-black text-[14px] font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />} Create account
        </button>
        <p className="text-[11px] text-white/45 text-center">
          By creating an account you accept the OFFENTLOGSPOT™ terms of use.
        </p>
      </form>

      <div className="mt-6 text-center text-[13px] text-white/60">
        Already have one?{" "}
        <Link to="/auth/sign-in" className="text-bk-gold">Sign in</Link>
      </div>
    </main>
  );
}
