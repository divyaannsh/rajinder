"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, FilePlus2, Plus, Printer, Save, Trash2, Upload } from "lucide-react";
import { REPRESENTATIVE_PHOTO, certificateDocs, company, models, registrations } from "@/data/site";
import { COMPLIANCE, SECTIONS, applyTender, modelValue, needsCheck, newSheet, parseTender, rowId, type GemRow, type GemSheet } from "@/data/gem";

/* GeM spec sheet maker. Paste a tender's specification (or edit the fields) and the sheet on the
   right follows it; Print saves it as a PDF to upload with the bid. Everything stays in this browser:
   the sheet being edited and the saved tenders are kept in localStorage, nothing is sent anywhere. */

const CURRENT = "rajindra-gem-current";
const SAVED = "rajindra-gem-saved";
type Saved = { name: string; savedAt: string; sheet: GemSheet };

const input = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand";
const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-steel";

export default function GemSpecTool() {
  const [sheet, setSheet] = useState<GemSheet>(() => newSheet());
  const [saved, setSaved] = useState<Saved[]>([]);
  const [paste, setPaste] = useState("");
  const [note, setNote] = useState("");
  const [ready, setReady] = useState(false);

  // load once, then keep the sheet being edited saved
  useEffect(() => {
    try {
      const c = localStorage.getItem(CURRENT);
      if (c) setSheet(JSON.parse(c));
      setSaved(JSON.parse(localStorage.getItem(SAVED) ?? "[]"));
    } catch { /* a broken entry: start fresh */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(CURRENT, JSON.stringify(sheet)); }, [sheet, ready]);

  const model = models.find((m) => m.name === sheet.model) ?? models[0];
  const set = (p: Partial<GemSheet>) => setSheet((s) => ({ ...s, ...p }));
  const setRow = (id: string, p: Partial<GemRow>) => setSheet((s) => ({ ...s, rows: s.rows.map((r) => (r.id === id ? { ...r, ...p } : r)) }));
  const sections = useMemo(() => [...new Set([...Object.values(SECTIONS), ...sheet.rows.map((r) => r.section)])], [sheet.rows]);
  const toCheck = sheet.rows.filter(needsCheck).length;

  function changeModel(name: string) {
    const m = models.find((x) => x.name === name) ?? models[0];
    // rows that come from the model's data follow the new model; everything else stays
    setSheet((s) => ({ ...s, model: m.name, rows: s.rows.map((r) => (r.key ? { ...r, offered: modelValue(m, r.key) } : r)) }));
  }

  function readTender() {
    const lines = parseTender(paste);
    if (!lines.length) { setNote("No parameters found. Put one per line: Parameter : Value"); return; }
    const res = applyTender(sheet.rows, lines);
    set({ rows: res.rows, showTender: true });
    setNote(`${lines.length} parameters read: ${res.matched} matched, ${res.added} added. Check the rows marked in yellow and set their compliance.`);
    setPaste("");
  }

  function save() {
    const name = sheet.bidNo.trim() || `${sheet.model} · ${sheet.buyer || "untitled"}`;
    const next = [{ name, savedAt: new Date().toISOString(), sheet }, ...saved.filter((x) => x.name !== name)];
    setSaved(next);
    localStorage.setItem(SAVED, JSON.stringify(next));
    setNote(`Saved as "${name}".`);
  }
  function removeSaved(name: string) {
    const next = saved.filter((x) => x.name !== name);
    setSaved(next);
    localStorage.setItem(SAVED, JSON.stringify(next));
  }
  function print() {
    if (toCheck > 0 && !confirm(`${toCheck} row${toCheck > 1 ? "s are" : " is"} still marked to check. Print anyway?`)) return;
    const t = document.title;
    // Chrome names the PDF after the page title
    document.title = ["Rajindra", sheet.model, "spec sheet", sheet.bidNo.replace(/[\\/]+/g, "-")].filter(Boolean).join(" ");
    window.print();
    document.title = t;
  }

  return (
    <div className="min-h-screen bg-ice print:bg-white">
      <style>{"@page{size:A4;margin:12mm 0}@media print{html,body{background:#fff}}"}</style>
      <div className="mx-auto grid max-w-[1500px] gap-6 p-4 lg:grid-cols-[minmax(0,560px)_1fr] lg:p-6 print:block print:p-0">

        {/* ───────── editor ───────── */}
        <div className="space-y-5 print:hidden">
          <header>
            <h1 className="text-2xl font-extrabold text-ink">GeM spec sheet maker</h1>
            <p className="mt-1 text-sm text-steel">Paste the tender&apos;s specification, check the yellow rows, then print or save as PDF. Your sheets stay in this browser only.</p>
          </header>

          <section className="rounded-2xl border border-line bg-white p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className={label} htmlFor="g-model">Model</label>
                <select id="g-model" className={input} value={sheet.model} onChange={(e) => changeModel(e.target.value)}>
                  {models.map((m) => <option key={m.name}>{m.name}</option>)}
                </select></div>
              <div><label className={label} htmlFor="g-date">Date</label>
                <input id="g-date" type="date" className={input} value={sheet.date} onChange={(e) => set({ date: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className={label} htmlFor="g-product">Product name</label>
                <input id="g-product" className={input} value={sheet.productName} onChange={(e) => set({ productName: e.target.value })} /></div>
              <div><label className={label} htmlFor="g-bid">Bid / tender no.</label>
                <input id="g-bid" className={input} placeholder="GEM/2026/B/1234567" value={sheet.bidNo} onChange={(e) => set({ bidNo: e.target.value })} /></div>
              <div><label className={label} htmlFor="g-buyer">Buyer</label>
                <input id="g-buyer" className={input} placeholder="Organisation" value={sheet.buyer} onChange={(e) => set({ buyer: e.target.value })} /></div>
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={sheet.showTender} onChange={(e) => set({ showTender: e.target.checked })} />
              Show the tender requirement and compliance columns
            </label>
          </section>

          <section className="rounded-2xl border border-line bg-white p-4">
            <label className={label} htmlFor="g-paste">Tender specification</label>
            <textarea id="g-paste" rows={6} className={`${input} font-mono text-[13px]`} value={paste} onChange={(e) => setPaste(e.target.value)}
              placeholder={"Copy the specification table from the bid document and paste it here, or type one per line:\nCooling capacity : 1 TR\nNoise level, dB (max) : ≤ 65 dB\nPower Supply : 230V ±10%, Single Phase AC"} />
            <button type="button" onClick={readTender} disabled={!paste.trim()}
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">
              <Upload className="size-4" aria-hidden="true" />Apply to sheet
            </button>
            {note && <p className="mt-2 text-sm text-steel" role="status">{note}</p>}
          </section>

          <section className="space-y-4">
            {toCheck > 0 && (
              <p className="flex items-center gap-2 rounded-xl bg-[#fff6dc] px-3 py-2 text-sm text-[#7a5200]">
                <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />{toCheck} row{toCheck > 1 ? "s" : ""} to check: no offer, an offer that differs from the tender, or a row added from the tender.
              </p>
            )}
            {sections.map((sec) => {
              const rows = sheet.rows.filter((r) => r.section === sec);
              return (
                <div key={sec} className="rounded-2xl border border-line bg-white p-4">
                  <h2 className="mb-3 text-sm font-bold text-ink">{sec}</h2>
                  <div className="space-y-3">
                    {rows.map((r) => (
                      <div key={r.id} className={`rounded-xl border p-3 ${needsCheck(r) ? "border-[#f0c75e] bg-[#fffaf0]" : "border-line"}`}>
                        <div className="flex gap-2">
                          <input aria-label="Parameter" className={`${input} font-semibold`} value={r.label} onChange={(e) => setRow(r.id, { label: e.target.value })} />
                          <button type="button" aria-label={`Remove ${r.label}`} onClick={() => set({ rows: sheet.rows.filter((x) => x.id !== r.id) })}
                            className="shrink-0 rounded-lg border border-line px-2 text-steel hover:border-red-300 hover:text-red-600"><Trash2 className="size-4" aria-hidden="true" /></button>
                        </div>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2">
                          <input aria-label="Tender requirement" placeholder="Tender requirement" className={input} value={r.required} onChange={(e) => setRow(r.id, { required: e.target.value })} />
                          <input aria-label="Our offer" placeholder="Our offer" className={input} value={r.offered} onChange={(e) => setRow(r.id, { offered: e.target.value })} />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <select aria-label="Compliance" className={`${input} w-auto`} value={r.compliance} onChange={(e) => setRow(r.id, { compliance: e.target.value })}>
                            <option value="">Compliance —</option>
                            {COMPLIANCE.map((c) => <option key={c}>{c}</option>)}
                          </select>
                          {r.check && (
                            <button type="button" onClick={() => setRow(r.id, { check: false, compliance: r.compliance || "Complies" })} className="inline-flex items-center gap-1 rounded-full border border-[#e3b23c] px-3 py-1.5 text-xs font-semibold text-[#7a5200]">
                              <Check className="size-3.5" aria-hidden="true" />Offer checked
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button type="button" onClick={() => set({ rows: [...sheet.rows, { id: rowId(), section: sec, label: "", required: "", offered: "", compliance: "" }] })}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand"><Plus className="size-4" aria-hidden="true" />Add parameter</button>
                </div>
              );
            })}
          </section>

          <section className="sticky bottom-0 -mx-4 flex flex-wrap gap-2 border-t border-line bg-ice/95 px-4 py-3 backdrop-blur lg:mx-0 lg:rounded-2xl lg:border">
            <button type="button" onClick={print} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white"><Printer className="size-4" aria-hidden="true" />Print / save PDF</button>
            <button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink"><Save className="size-4" aria-hidden="true" />Save tender</button>
            <button type="button" onClick={() => { if (confirm("Start a new sheet? The current one is cleared (saved tenders are kept).")) { setSheet(newSheet(sheet.model)); setNote(""); } }}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink"><FilePlus2 className="size-4" aria-hidden="true" />New sheet</button>
          </section>

          {saved.length > 0 && (
            <section className="rounded-2xl border border-line bg-white p-4">
              <h2 className="mb-2 text-sm font-bold text-ink">Saved tenders</h2>
              <ul className="divide-y divide-line">
                {saved.map((x) => (
                  <li key={x.name} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <button type="button" className="text-left font-semibold text-brand hover:underline" onClick={() => { setSheet(x.sheet); setNote(`Opened "${x.name}".`); }}>{x.name}</button>
                    <span className="flex items-center gap-3 text-steel">
                      {new Date(x.savedAt).toLocaleDateString("en-IN")}
                      <button type="button" aria-label={`Delete ${x.name}`} onClick={() => removeSaved(x.name)} className="hover:text-red-600"><Trash2 className="size-4" aria-hidden="true" /></button>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* ───────── the sheet ───────── */}
        <div className="overflow-x-auto lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto print:static print:max-h-none print:overflow-visible">
          <div className="origin-top-left [zoom:.62] sm:[zoom:.8] xl:[zoom:.9] print:[zoom:1]">
            <Sheet sheet={sheet} photo={model.photo} sections={sections} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Sheet({ sheet, photo, sections }: { sheet: GemSheet; photo?: string; sections: string[] }) {
  const t = sheet.showTender;
  const date = sheet.date ? new Date(sheet.date + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "";
  const iso = certificateDocs.filter((c) => c.title.startsWith("ISO")).map((c) => c.title).join(" · ");
  return (
    <article className="mx-auto flex min-h-[297mm] w-[210mm] flex-col bg-white px-[14mm] py-[12mm] text-[#0a1a3f] shadow-[0_20px_60px_-30px_rgba(10,26,63,.45)] print:min-h-[273mm] print:py-0 print:shadow-none">
      <header className="flex items-center justify-between border-b-2 border-[#234982] pb-[4mm]">
        <Image src="/images/logo.png" alt="Rajindra Air Conditioner" width={220} height={60} className="h-auto w-[52mm]" />
        <div className="text-right text-[9.5pt] leading-snug text-[#4a5670]">
          <b className="block text-[12pt] text-[#0a1a3f]">Technical specification sheet</b>
          {sheet.bidNo && <span className="block">Bid no. {sheet.bidNo}</span>}
          {sheet.buyer && <span className="block">Buyer: {sheet.buyer}</span>}
          {date && <span className="block">Date: {date}</span>}
        </div>
      </header>

      <div className="mt-[6mm] grid grid-cols-[1fr_48mm] items-center gap-[6mm]">
        <div>
          <p className="text-[8.5pt] font-bold uppercase tracking-[.18em] text-[#234982]">{sheet.productName}</p>
          <h2 className="mt-[1mm] text-[30pt] font-extrabold leading-none tracking-tight">Model {sheet.model}</h2>
          <p className="mt-[2.5mm] text-[10pt] text-[#4a5670]">Manufactured by {registrations.firmName}, Greater Noida, U.P. · Make in India</p>
        </div>
        <div className="relative h-[42mm] rounded-[3mm] border border-[#d9e1ee] bg-white p-[2mm]">
          <Image src={photo ?? REPRESENTATIVE_PHOTO} alt="" fill sizes="200px" className="object-contain p-[2mm]" />
          {!photo && <span className="absolute bottom-[1.5mm] left-[1.5mm] rounded bg-white/90 px-1 text-[6.5pt] text-[#8a94a8]">Representative photo</span>}
        </div>
      </div>

      <table className="mt-[6mm] w-full border-collapse text-[9pt]">
        <thead>
          <tr className="bg-[#234982] text-left text-white">
            <th className="w-[7mm] px-[2mm] py-[1.8mm] font-semibold">#</th>
            <th className="px-[2mm] py-[1.8mm] font-semibold">Parameter</th>
            {t && <th className="px-[2mm] py-[1.8mm] font-semibold">Tender requirement</th>}
            <th className="px-[2mm] py-[1.8mm] font-semibold">{t ? "Offered" : "Specification"}</th>
            {t && <th className="w-[22mm] px-[2mm] py-[1.8mm] font-semibold">Compliance</th>}
          </tr>
        </thead>
        {(() => {
          let i = 0;
          return sections.map((sec) => {
            const rows = sheet.rows.filter((r) => r.section === sec && (r.label.trim() || r.offered.trim()));
            if (!rows.length) return null;
            return (
              <tbody key={sec} className="break-inside-avoid">
                <tr><td colSpan={t ? 5 : 3} className="bg-[#eef2f9] px-[2mm] pb-[1.2mm] pt-[2mm] text-[8.5pt] font-bold uppercase tracking-wide text-[#234982]">{sec}</td></tr>
                {rows.map((r) => (
                  <tr key={r.id} className="break-inside-avoid border-b border-[#e3e8f1] align-top">
                    <td className="px-[2mm] py-[1.6mm] text-[#8a94a8]">{++i}</td>
                    <td className="px-[2mm] py-[1.6mm] font-semibold text-[#2c3a55]">{r.label}</td>
                    {t && <td className="px-[2mm] py-[1.6mm] text-[#4a5670]">{r.required || "—"}</td>}
                    <td className="px-[2mm] py-[1.6mm]">{r.offered || "—"}</td>
                    {t && <td className="px-[2mm] py-[1.6mm] font-semibold">{r.compliance || "—"}</td>}
                  </tr>
                ))}
              </tbody>
            );
          });
        })()}
      </table>

      <div className="mt-auto break-inside-avoid pt-[8mm]">
        <div className="flex items-end justify-between gap-[8mm]">
          <p className="max-w-[110mm] text-[7.5pt] leading-snug text-[#8a94a8]">Specifications as offered for the bid above; the product is supplied, installed and commissioned as per the bid terms. Custom capacities built to order.</p>
          <div className="w-[60mm] text-center text-[8.5pt]">
            <div className="h-[16mm]" />
            <div className="border-t border-[#0a1a3f] pt-[1mm]">For {registrations.firmName}<br /><span className="text-[#4a5670]">Authorised signatory (sign &amp; stamp)</span></div>
          </div>
        </div>
        <footer className="mt-[5mm] border-t border-[#d9e1ee] pt-[3mm] text-[7.5pt] leading-[1.6] text-[#4a5670]">
          <div><b className="text-[#0a1a3f]">{registrations.firmName}</b> · Manufacturer since 1997 · {iso} · CE · UKCA</div>
          <div>Works: {company.factory}</div>
          <div>Office: {company.office}</div>
          <div>GSTIN {registrations.gstin.map((g) => `${g.value} (${g.state})`).join(", ")} · Udyam {registrations.udyam} · GeM seller ID {registrations.gemSellerId}</div>
          <div>{company.phoneDisplay} · {company.email}</div>
        </footer>
      </div>
    </article>
  );
}
