import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { resetPasswordMock } from "@/lib/bk/auth";
import { BrandMark } from "@/components/brand/BrandMark";
import { ArrowLeft, Mail, Loader2, CheckCircle2 } from "lucide-react";
import { Field } from "./sign-in";

export const Route = createFileRoute("/auth/forgot")({
  head: () => ({
    meta: [
      { title: "Reset password — BASTION-KERN™" },
      { name: "description", content: "Recover access to your command center." },
      { property: "og:title", content: "Reset password — BASTION-KERN™" },
      { property: "og:description", content: "Recover your command center access." },
    ],
  }),
  component: ForgotPage,
});

function ForgotPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await resetPasswordMock(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-4 pt-4 pb-24 min-h-screen">
      <Link to="/auth/sign-in" className="inline-flex items-center gap-1 text-[13px] text-white/60 mt-2">
        <ArrowLeft className="w-4 h-4" /> Back to sign in
      </Link>
      <div className="mt-6 flex flex-col items-center text-center">
        <BrandMark size={56} glow />
        <h1 className="text-[22px] font-semibold mt-4">Reset your password</h1>
        <p className="text-[13px] text-white/60 mt-1">
          We'll send you a recovery link.
        </p>
      </div>

      {sent ? (
        <div className="mt-8 rounded-2xl glass p-5 text-center">
          <CheckCircle2 className="w-8 h-8 mx-auto text-bk-green" />
          <div className="mt-2 text-[15px] font-medium">Check your inbox</div>
          <p className="mt-1 text-[12.5px] text-white/60">
            A recovery link has been sent to <span className="text-white">{email}</span>.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-7 space-y-3">
          <Field
            icon={<Mail className="w-4 h-4" />}
            type="email"
            placeholder="you@email.com"
            value={email}
            onChange={setEmail}
          />
          {error && <div className="text-[12px] text-bk-red">{error}</div>}
          <button
            type="submit"
            disabled={busy}
            className="w-full h-12 rounded-full bg-bk-gold text-black text-[14px] font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />} Send recovery link
          </button>
        </form>
      )}
    </main>
  );
}
