export function QuickStats({
  items,
}: {
  items: { label: string; value: number | string; hint?: string }[];
}) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {items.map((s) => (
        <div
          key={s.label}
          className="rounded-xl border border-white/8 bg-white/[0.035] px-2 py-2.5 text-center"
        >
          <div className="text-[16px] font-semibold tabular-nums">
            {s.value}
          </div>
          <div className="text-[10.5px] text-white/55 leading-tight mt-0.5">
            {s.label}
          </div>
        </div>
      ))}
    </div>
  );
}
