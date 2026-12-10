"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, LockKeyhole, Trash2 } from "lucide-react";
import { COMPANY_PREFIX, DEFAULT_STAMP_MM, NO_STAMP, cleanStamp, loadStamps, pickStamp, saveStamps, unlockCompanyStamps, type Stamp } from "@/lib/stamps";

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
  const [password, setPassword] = useState("");
  const [lockMsg, setLockMsg] = useState("");
  const current = pickStamp(stamps, stampId);
  const hasCompany = stamps.some((s) => s.id.startsWith(COMPANY_PREFIX));

  async function unlock() {
    setBusy(true);
    setLockMsg("Unlocking…");
    try {
      const company = await unlockCompanyStamps(password);
      // company stamps first, then any uploaded ones
      setStamps([...company, ...stamps.filter((s) => !company.some((c) => c.id === s.id))]);
      onChange({ stampId: company[0]?.id });
      setPassword("");
      setLockMsg("");
    } catch (e) {
      setLockMsg(e instanceof Error && e.message === "wrong-password" ? "Wrong password. Try again." : "Could not load the company stamps. Check the internet connection.");
    }
    setBusy(false);
  }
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
      <p className="mt-1 text-xs text-steel">Choose the stamp to print. The company stamps are locked with a password: enter it once on this computer and they stay here. You can also add another stamp from a photo (the paper is removed automatically).</p>
      {!hasCompany && (
        <form className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-ice p-3" onSubmit={(e) => { e.preventDefault(); if (password.trim()) unlock(); }}>
          <LockKeyhole className="size-4 text-steel" aria-hidden="true" />
          <label htmlFor="stamp-pass" className="text-sm font-semibold text-ink">Company stamps</label>
          <input id="stamp-pass" type="password" autoComplete="off" placeholder="Stamp password" value={password} onChange={(e) => setPassword(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-line bg-white px-3 py-1.5 text-sm uppercase tracking-wider outline-none focus:border-brand" />
          <button type="submit" disabled={busy || !password.trim()} className="rounded-full bg-ink px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-40">Unlock</button>
          {lockMsg && <p className="w-full text-xs text-steel" role="status">{lockMsg}</p>}
        </form>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => onChange({ stampId: NO_STAMP })} className={`${tile(!current)} text-xs font-semibold text-steel`} aria-pressed={!current}>No stamp</button>
        {stamps.map((s) => (
          <div key={s.id} className="relative">
            <button type="button" onClick={() => onChange({ stampId: s.id })} className={tile(current?.id === s.id)} aria-pressed={current?.id === s.id} title={s.name}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a data URL kept in this browser */}
              <img src={s.src} alt={s.name} className="max-h-full max-w-full object-contain" />
            </button>
            <span className="mt-1 block w-24 truncate text-center text-[11px] text-steel">{s.name}</span>
            <button type="button" aria-label={`Delete stamp ${s.name}`} onClick={() => { if (confirm(`Remove "${s.name}" from this browser?${s.id.startsWith(COMPANY_PREFIX) ? " (It can be unlocked again with the password.)" : ""}`)) setStamps(stamps.filter((x) => x.id !== s.id)); }}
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
