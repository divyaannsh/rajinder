"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { DEFAULT_STAMP_MM, NO_STAMP, cleanStamp, loadStamps, pickStamp, saveStamps, type Stamp } from "@/lib/stamps";

/** The stamps saved in this browser, shared by the GeM sheet and the quotation. */
export function useStamps() {
  const [stamps, setStamps] = useState<Stamp[]>([]);
  useEffect(() => { setStamps(loadStamps()); }, []);
  const update = (list: Stamp[]) => {
    try { saveStamps(list); } catch { alert("This browser has no room left for another stamp. Delete one first."); return; }
    setStamps(list);
  };
  return [stamps, update] as const;
}

/* Editor panel: choose the stamp a document prints, add a stamp from a photo, set its size. */
export function StampPicker({ stamps, setStamps, stampId, stampMm, onChange }: {
  stamps: Stamp[];
  setStamps: (list: Stamp[]) => void;
  stampId?: string;
  stampMm?: number;
  onChange: (p: { stampId?: string; stampMm?: number }) => void;
}) {
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const current = pickStamp(stamps, stampId);
  const mm = stampMm ?? DEFAULT_STAMP_MM;

  async function add(f?: File) {
    if (!f) return;
    setBusy(true);
    try {
      const s = { id: `s${Date.now().toString(36)}`, name: f.name.replace(/\.[^.]+$/, "").slice(0, 40) || "Stamp", ...(await cleanStamp(f)) };
      setStamps([...stamps, s]);
      onChange({ stampId: s.id });
    } catch {
      alert("Could not read that image. Try a JPG or PNG photo of the stamp.");
    }
    setBusy(false);
    if (file.current) file.current.value = "";
  }

  const tile = (on: boolean) => `relative grid h-24 w-24 place-items-center rounded-xl border-2 bg-white p-1.5 ${on ? "border-brand" : "border-line hover:border-steel"}`;

  return (
    <section className="rounded-2xl border border-line bg-white p-4">
      <h2 className="text-sm font-bold text-ink">Stamp &amp; signature</h2>
      <p className="mt-1 text-xs text-steel">Upload a photo of the stamp (or of a signed stamp). The paper is removed automatically. Stamps stay in this browser only and are never put on the website.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => onChange({ stampId: NO_STAMP })} className={`${tile(!current)} text-xs font-semibold text-steel`} aria-pressed={!current}>No stamp</button>
        {stamps.map((s) => (
          <div key={s.id} className="relative">
            <button type="button" onClick={() => onChange({ stampId: s.id })} className={tile(current?.id === s.id)} aria-pressed={current?.id === s.id} title={s.name}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a data URL kept in this browser */}
              <img src={s.src} alt={s.name} className="max-h-full max-w-full object-contain" />
            </button>
            <button type="button" aria-label={`Delete stamp ${s.name}`} onClick={() => { if (confirm(`Delete the stamp "${s.name}" from this browser?`)) setStamps(stamps.filter((x) => x.id !== s.id)); }}
              className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full border border-line bg-white text-steel hover:text-red-600"><Trash2 className="size-3.5" aria-hidden="true" /></button>
          </div>
        ))}
        <button type="button" onClick={() => file.current?.click()} disabled={busy} className={`${tile(false)} border-dashed text-xs font-semibold text-brand`}>
          <span className="grid place-items-center gap-1"><ImagePlus className="size-5" aria-hidden="true" />{busy ? "Reading…" : "Add stamp"}</span>
        </button>
        <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => add(e.target.files?.[0])} />
      </div>
      {current && (
        <label className="mt-3 flex items-center gap-3 text-sm text-ink">
          Size
          <input type="range" min={18} max={45} value={mm} onChange={(e) => onChange({ stampMm: +e.target.value })} className="w-40" />
          <span className="tabular-nums text-steel">{mm} mm</span>
        </label>
      )}
    </section>
  );
}
