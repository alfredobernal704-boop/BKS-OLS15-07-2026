import type { SheetState } from "@/lib/bk/store";
import { useNews } from "@/lib/bk/hooks";
import { formatRelativeTime } from "@/lib/bk/format";
import { Newspaper, ExternalLink } from "lucide-react";

export function NewsPanel({ state }: { state: SheetState }) {
  const { data = [] } = useNews();
  return (
    <div className="space-y-4 pt-1">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-bk-gold">
          Verified News Feed
        </div>
        <h2 className="text-[19px] font-semibold">
          Truth, curated. Bias, removed.
        </h2>
        <div className="mt-0.5 text-[12px] text-white/60">
          {data.length} briefings · GDELT DOC 2.0
        </div>
      </div>

      <div className="space-y-2">
        {data.slice(0, state === "full" ? 40 : 6).map((n) => (
          <a
            key={n.id}
            href={String(n.extra?.url ?? "#")}
            target="_blank"
            rel="noreferrer"
            className="block rounded-2xl border border-white/8 bg-white/[0.035] hover:bg-white/[0.06] p-3.5"
          >
            <div className="flex gap-3">
              <div className="w-11 h-11 shrink-0 rounded-xl grid place-items-center bg-bk-gold/15 border border-bk-gold/30">
                <Newspaper className="w-5 h-5 text-bk-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-medium leading-snug line-clamp-2">
                  {n.title}
                </div>
                <div className="mt-1 flex items-center gap-2 text-[11.5px] text-white/50">
                  <span>{n.source}</span>
                  <span>·</span>
                  <span>{formatRelativeTime(n.time)}</span>
                  {n.country && (
                    <>
                      <span>·</span>
                      <span className="uppercase">{n.country}</span>
                    </>
                  )}
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-white/40 mt-1" />
            </div>
          </a>
        ))}
        {data.length === 0 && (
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6 text-center text-sm text-white/50">
            Loading verified stories…
          </div>
        )}
      </div>
    </div>
  );
}
