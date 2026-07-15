import { createFileRoute, ClientOnly, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Trash2,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  MapIcon,
  Info,
} from "lucide-react";
import {
  estimateTiles,
  listAreas,
  saveArea,
  removeArea,
  downloadArea,
  useOnlineStatus,
  clearAllTiles,
  type OfflineArea,
} from "@/lib/bk/offline";

export const Route = createFileRoute("/offline")({
  head: () => ({
    meta: [
      { title: "Offline Maps — BASTION-KERN™" },
      { name: "description", content: "Download map regions and live-feed snapshots for field operations without connectivity." },
      { property: "og:title", content: "Offline Maps — BASTION-KERN™" },
      { property: "og:description", content: "Never lose situational awareness." },
    ],
  }),
  component: () => (
    <ClientOnly fallback={<div className="p-6 text-center text-sm text-white/60">Loading…</div>}>
      <OfflinePage />
    </ClientOnly>
  ),
});

function OfflinePage() {
  const online = useOnlineStatus();
  const [name, setName] = useState("Home region");
  const [w, setW] = useState(-99.4);
  const [s, setS] = useState(19.2);
  const [e, setE] = useState(-98.9);
  const [n, setN] = useState(19.7);
  const [zMin, setZMin] = useState(10);
  const [zMax, setZMax] = useState(13);
  const [areas, setAreas] = useState<OfflineArea[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number; bytes: number } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const bbox: [number, number, number, number] = [w, s, e, n];
  const estimated = useMemo(() => estimateTiles(bbox, zMin, zMax), [w, s, e, n, zMin, zMax]);
  const estMB = ((estimated * 22) / 1024).toFixed(1);

  useEffect(() => {
    listAreas().then(setAreas);
  }, []);

  const download = async () => {
    setBusy(true);
    setProgress({ done: 0, total: estimated, bytes: 0 });
    abortRef.current = new AbortController();
    try {
      const r = await downloadArea(bbox, zMin, zMax, setProgress, abortRef.current.signal);
      const area: OfflineArea = {
        id: crypto.randomUUID(),
        name,
        bbox,
        minZoom: zMin,
        maxZoom: zMax,
        tiles: r.tiles,
        bytes: r.bytes,
        createdAt: Date.now(),
      };
      await saveArea(area);
      setAreas(await listAreas());
    } catch {
      // ignore
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const remove = async (id: string) => {
    await removeArea(id);
    setAreas(await listAreas());
  };

  const clearAll = async () => {
    await clearAllTiles();
    for (const a of areas) await removeArea(a.id);
    setAreas([]);
  };

  return (
    <main className="mx-auto max-w-md px-4 pt-4 pb-8 space-y-5">
      <div className="pt-2 flex items-center gap-3">
        <Link to="/profile" className="w-9 h-9 rounded-full glass grid place-items-center">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-bk-gold">Offline maps</div>
          <h1 className="text-[22px] font-semibold leading-tight">Field mode</h1>
        </div>
        <div className={`ml-auto text-[11px] px-2.5 py-1 rounded-full ${online ? "bg-bk-green/15 text-bk-green" : "bg-bk-amber/15 text-bk-amber"}`}>
          {online ? "Online" : "Offline"}
        </div>
      </div>

      <section className="rounded-2xl glass p-4 space-y-3">
        <div>
          <label className="text-[11px] uppercase tracking-widest text-white/50">Region name</label>
          <input
            value={name}
            onChange={(ev) => setName(ev.target.value)}
            className="mt-1 w-full bg-white/5 border border-white/10 rounded-xl px-3 h-10 text-[14px] outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <NumField label="West" v={w} onChange={setW} step={0.01} />
          <NumField label="East" v={e} onChange={setE} step={0.01} />
          <NumField label="South" v={s} onChange={setS} step={0.01} />
          <NumField label="North" v={n} onChange={setN} step={0.01} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <RangeField label={`Zoom min (${zMin})`} min={4} max={16} value={zMin} onChange={setZMin} />
          <RangeField label={`Zoom max (${zMax})`} min={zMin} max={16} value={zMax} onChange={setZMax} />
        </div>
        <div className="flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/8 px-3 py-2 text-[12px] text-white/70">
          <span className="inline-flex items-center gap-1.5"><MapIcon className="w-3.5 h-3.5 text-bk-cyan" />{estimated.toLocaleString()} tiles</span>
          <span className="tabular-nums">≈ {estMB} MB</span>
        </div>
        {progress && (
          <div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-bk-gold"
                style={{ width: `${Math.round((progress.done / Math.max(progress.total, 1)) * 100)}%` }}
              />
            </div>
            <div className="mt-1 text-[11px] text-white/55 flex justify-between tabular-nums">
              <span>{progress.done} / {progress.total} tiles</span>
              <span>{(progress.bytes / 1024 / 1024).toFixed(2)} MB</span>
            </div>
          </div>
        )}
        <button
          disabled={busy}
          onClick={download}
          className="w-full h-11 rounded-full bg-bk-gold text-black text-[13.5px] font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          {busy ? "Downloading…" : "Download region"}
        </button>
      </section>

      <section>
        <div className="flex items-center justify-between mb-2">
          <div className="text-[11px] uppercase tracking-[0.16em] text-white/70">Saved regions</div>
          {areas.length > 0 && (
            <button onClick={clearAll} className="text-[11px] text-bk-red">Clear all</button>
          )}
        </div>
        {areas.length === 0 ? (
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6 text-center text-sm text-white/50">
            No offline regions yet.
          </div>
        ) : (
          <div className="space-y-2">
            {areas.map((a) => (
              <div key={a.id} className="rounded-xl border border-white/8 bg-white/[0.035] p-3 flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 text-bk-green" />
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-medium truncate">{a.name}</div>
                  <div className="text-[11px] text-white/55">
                    z{a.minZoom}–{a.maxZoom} · {a.tiles} tiles · {(a.bytes / 1024 / 1024).toFixed(1)} MB
                  </div>
                </div>
                <button onClick={() => remove(a.id)} className="p-2 text-bk-red">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="text-[11.5px] text-white/45 flex items-start gap-1.5">
        <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        Offline tiles are stored in your browser cache and served automatically when connectivity is lost.
      </p>
    </main>
  );
}

function NumField({ label, v, onChange, step = 0.1 }: { label: string; v: number; onChange: (n: number) => void; step?: number }) {
  return (
    <label className="block">
      <div className="text-[10.5px] uppercase tracking-widest text-white/50">{label}</div>
      <input
        type="number"
        step={step}
        value={v}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full bg-white/5 border border-white/10 rounded-xl px-3 h-9 text-[13px] tabular-nums outline-none"
      />
    </label>
  );
}
function RangeField({ label, min, max, value, onChange }: { label: string; min: number; max: number; value: number; onChange: (n: number) => void }) {
  return (
    <label className="block">
      <div className="text-[10.5px] uppercase tracking-widest text-white/50">{label}</div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full mt-2 accent-[var(--bk-gold)]"
      />
    </label>
  );
}
