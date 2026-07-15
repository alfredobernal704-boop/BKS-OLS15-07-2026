import { Sparkles, ArrowRight } from "lucide-react";

export function AISummary({
  title,
  bullets,
  cta,
  accent = "cyan",
}: {
  title: string;
  bullets: string[];
  cta?: string;
  accent?: "cyan" | "violet" | "gold";
}) {
  const color =
    accent === "violet"
      ? "var(--bk-violet)"
      : accent === "gold"
      ? "var(--bk-gold)"
      : "var(--bk-cyan)";
  return (
    <div
      className="rounded-2xl p-4 border relative overflow-hidden"
      style={{
        background: `linear-gradient(135deg, color-mix(in oklab, ${color} 12%, transparent), color-mix(in oklab, ${color} 3%, transparent))`,
        borderColor: `color-mix(in oklab, ${color} 30%, transparent)`,
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-3.5 h-3.5" style={{ color }} />
        <div
          className="text-[11px] uppercase tracking-[0.18em] font-medium"
          style={{ color }}
        >
          {title}
        </div>
      </div>
      <ul className="space-y-1.5 text-[13.5px] leading-relaxed">
        {bullets.map((b, i) => (
          <li key={i} className="flex gap-2">
            <span
              className="mt-1.5 w-1 h-1 rounded-full shrink-0"
              style={{ background: color }}
            />
            <span className="text-white/85">{b}</span>
          </li>
        ))}
      </ul>
      {cta && (
        <button
          className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium"
          style={{ color }}
        >
          {cta} <ArrowRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
