import { useBK } from "@/lib/bk/store";

const CATS = [
  { id: "all", label: "All", emoji: "🌍" },
  { id: "earthquake", label: "Earthquakes", emoji: "🌎" },
  { id: "weather", label: "Weather", emoji: "🌦" },
  { id: "storm", label: "Storms", emoji: "🌪" },
  { id: "wildfire", label: "Wildfires", emoji: "🔥" },
  { id: "flood", label: "Floods", emoji: "🌊" },
  { id: "volcano", label: "Volcanoes", emoji: "🌋" },
  { id: "satellite", label: "Satellites", emoji: "🛰" },
  { id: "news", label: "News", emoji: "📰" },
] as const;

export function CategoryChips() {
  const { category, setCategory } = useBK();
  return (
    <div className="-mx-4 px-4 overflow-x-auto no-scrollbar">
      <div className="flex gap-2 py-1">
        {CATS.map((c) => {
          const active = category === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12.5px] transition-colors ${
                active
                  ? "bg-bk-violet/20 border-bk-violet/50 text-white"
                  : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
              }`}
            >
              <span>{c.emoji}</span>
              {c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
