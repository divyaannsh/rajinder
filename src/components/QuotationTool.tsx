"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Copy, FilePlus2, Printer, Save, Trash2 } from "lucide-react";
import { models, products, registrations } from "@/data/site";
import {
  DEFAULT_PREFS, ISSUERS, STATES, addDays, blankItem, finYear, gstinState, inr, issuer, modelItem, newQuote, nextNo, productItem,
  quotedModels, seqOf, specRows, today, totals, type Customer, type Prefs, type Quote, type QuoteItem, type TaxMode,
} from "@/data/quote";
import { DocFooter, PRINT_CSS, Signatory, ToolNav, longDate } from "@/components/docs/DocParts";
import { StampPicker, useStamps } from "@/components/docs/StampPicker";
import { DEFAULT_STAMP_MM, pickStamp, type Stamp } from "@/lib/stamps";

/* Quotation maker. Fill in the customer and the items, check the preview, then Print saves a PDF.
   Everything stays in this browser (localStorage): the quotation being edited, saved quotations,
   the default terms, bank details, the last rate used for each model and the stamps. */

const CURRENT = "rajindra-quote-current";
const SAVED = "rajindra-quote-saved";
const PREFS = "rajindra-quote-prefs";
type Saved = { no: string; savedAt: string; quote: Quote };

const input = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand";
const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-steel";
const card = "rounded-2xl border border-line bg-white p-4";

const read = <T,>(key: string, fallback: T): T => {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
};

export default function QuotationTool() {
  const [q, setQ] = useState<Quote | null>(null);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [stamps, setStamps] = useStamps();
  const [note, setNote] = useState("");

  // load once; then keep the quotation being edited saved
  useEffect(() => {
    const p = { ...DEFAULT_PREFS, ...read<Partial<Prefs>>(PREFS, {}) };
    const s = read<Saved[]>(SAVED, []);
    setPrefs(p);
    setSaved(s);
    setQ(read<Quote | null>(CURRENT, null) ?? newQuote(p, nextNo(today(), s.map((x) => x.no), p.lastNo)));
  }, []);
  useEffect(() => { if (q) localStorage.setItem(CURRENT, JSON.stringify(q)); }, [q]);

  const t = useMemo(() => (q ? totals(q) : null), [q]);
  const customers = useMemo(() => {
    const m = new Map<string, Customer>();
    saved.forEach((x) => { const k = `${x.quote.to.org}|${x.quote.to.name}`.trim(); if (x.quote.to.org && !m.has(k)) m.set(k, x.quote.to); });
    return [...m.values()];
  }, [saved]);

  if (!q || !t) return <div className="min-h-screen bg-ice" />;

  const set = (p: Partial<Quote>) => setQ((x) => (x ? { ...x, ...p } : x));
  const setTo = (p: Partial<Customer>) => setQ((x) => (x ? { ...x, to: { ...x.to, ...p } } : x));
  const setItem = (id: string, p: Partial<QuoteItem>) => setQ((x) => (x ? { ...x, items: x.items.map((i) => (i.id === id ? { ...i, ...p } : i)) } : x));
  const savePrefs = (p: Partial<Prefs>) => { const next = { ...prefs, ...p }; setPrefs(next); localStorage.setItem(PREFS, JSON.stringify(next)); };
  const allNos = () => saved.map((x) => x.no);

  function addItem(v: string) {
    if (!v || !q) return;
    const m = models.find((x) => `m:${x.name}` === v);
    const item = m ? modelItem(m, prefs) : v.startsWith("p:") ? productItem(v.slice(2), prefs) : blankItem();
    set({ items: [...q.items, item] });
  }

  function save() {
    if (!q) return;
    const fy = finYear(q.date);
    const rates = { ...prefs.rates };
    q.items.forEach((i) => { if (i.model && i.rate > 0) rates[i.model] = i.rate; });
    savePrefs({ rates, lastNo: { ...prefs.lastNo, [fy]: Math.max(prefs.lastNo[fy] ?? 0, seqOf(q.no, fy)) } });
    const next = [{ no: q.no, savedAt: new Date().toISOString(), quote: q }, ...saved.filter((x) => x.no !== q.no)];
    setSaved(next);
    localStorage.setItem(SAVED, JSON.stringify(next));
    setNote(`Saved ${q.no}.`);
  }
  function removeSaved(no: string) {
    if (!confirm(`Delete quotation ${no} from this browser?`)) return;
    const next = saved.filter((x) => x.no !== no);
    setSaved(next);
    localStorage.setItem(SAVED, JSON.stringify(next));
  }
  function copyToNew() {
    if (!q) return;
    const date = today();
    setQ({ ...q, date, no: nextNo(date, [...allNos(), q.no], prefs.lastNo), items: q.items.map((i) => ({ ...i })) });
    setNote("Copied to a new quotation number with today's date. Save it to keep it.");
  }
  function startNew() {
    if (!confirm("Start a new quotation? Unsaved changes to this one are lost (saved quotations are kept).")) return;
    setQ(newQuote(prefs, nextNo(today(), [...allNos(), q?.no ?? ""], prefs.lastNo)));
    setNote("");
  }
  function print() {
    if (!q) return;
    const issues = [
      !q.to.org.trim() && !q.to.name.trim() && "no customer",
      q.items.some((i) => !(i.rate > 0)) && "an item without a rate",
      t?.kind === "gst" && "the customer's state is not set (GST shown as one line)",
    ].filter(Boolean);
    if (issues.length && !confirm(`This quotation has ${issues.join(", ")}. Print anyway?`)) return;
    const old = document.title;
    document.title = ["Rajindra quotation", q.no.replace(/[\\/]+/g, "-"), q.to.org].filter(Boolean).join(" ");
    window.print();
    document.title = old;
  }

  const autoState = gstinState(q.to.gstin);
  const from = issuer(q.from);
  const taxNote =
    t.kind === "intra" ? `${STATES[q.from]} to ${STATES[t.buyer]}: same state, CGST + SGST`
    : t.kind === "inter" ? `${STATES[q.from]} to ${STATES[t.buyer]}: other state, IGST`
    : t.kind === "gst" ? "Set the customer's GSTIN or state to split GST into CGST + SGST or IGST"
    : "No GST (export or exempt)";

  return (
    <div className="min-h-screen bg-ice print:bg-white">
      <style>{PRINT_CSS}</style>
      <div className="mx-auto grid max-w-[1500px] gap-6 p-4 lg:grid-cols-[minmax(0,560px)_1fr] lg:p-6 print:block print:p-0">

        {/* ───────── editor ───────── */}
        <div className="space-y-5 print:hidden">
          <header>
            <ToolNav here="quote" />
            <h1 className="text-2xl font-extrabold text-ink">Quotation maker</h1>
            <p className="mt-1 text-sm text-steel">Fill in the customer and items, check the preview, then print or save as PDF. Quotations and prices stay in this browser only.</p>
          </header>

          <section className={card}>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className={label} htmlFor="q-no">Quotation no.</label>
                <input id="q-no" className={input} value={q.no} onChange={(e) => set({ no: e.target.value })} /></div>
              <div><label className={label} htmlFor="q-date">Date</label>
                <input id="q-date" type="date" className={input} value={q.date} onChange={(e) => set({ date: e.target.value })} /></div>
              <div><label className={label} htmlFor="q-from">Issued from</label>
                <select id="q-from" className={input} value={q.from} onChange={(e) => set({ from: e.target.value })}>
                  {ISSUERS.map((i) => <option key={i.code} value={i.code}>{i.label} · GSTIN {i.gstin}</option>)}
                </select></div>
              <div><label className={label} htmlFor="q-valid">Valid for (days)</label>
                <input id="q-valid" type="number" min={1} className={input} value={q.validDays} onChange={(e) => set({ validDays: Math.max(1, +e.target.value || 1) })} /></div>
              <div className="sm:col-span-2"><label className={label} htmlFor="q-ref">Your reference / enquiry</label>
                <input id="q-ref" className={input} placeholder="e.g. Email of 8 Dec 2026, Enquiry no. 123" value={q.ref} onChange={(e) => set({ ref: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className={label} htmlFor="q-sub">Subject</label>
                <input id="q-sub" className={input} value={q.subject} onChange={(e) => set({ subject: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className={label} htmlFor="q-intro">Opening lines</label>
                <textarea id="q-intro" rows={2} className={input} value={q.intro} onChange={(e) => set({ intro: e.target.value })} /></div>
            </div>
          </section>

          <section className={card}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-ink">Customer</h2>
              {customers.length > 0 && (
                <select aria-label="Fill from a past quotation" className={`${input} w-auto max-w-[60%]`} value="" onChange={(e) => { const c = customers[+e.target.value]; if (c) setTo(c); }}>
                  <option value="">Fill from a past quotation…</option>
                  {customers.map((c, i) => <option key={i} value={i}>{[c.org, c.name].filter(Boolean).join(" · ")}</option>)}
                </select>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className={label} htmlFor="c-org">Organisation</label>
                <input id="c-org" className={input} value={q.to.org} onChange={(e) => setTo({ org: e.target.value })} /></div>
              <div><label className={label} htmlFor="c-name">Contact person</label>
                <input id="c-name" className={input} placeholder="Dr. / Mr. / Ms." value={q.to.name} onChange={(e) => setTo({ name: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className={label} htmlFor="c-addr">Address</label>
                <textarea id="c-addr" rows={2} className={input} value={q.to.address} onChange={(e) => setTo({ address: e.target.value })} /></div>
              <div><label className={label} htmlFor="c-gstin">GSTIN (optional)</label>
                <input id="c-gstin" className={`${input} uppercase`} maxLength={15} value={q.to.gstin} onChange={(e) => setTo({ gstin: e.target.value.toUpperCase() })} /></div>
              <div><label className={label} htmlFor="c-state">State (place of supply)</label>
                <select id="c-state" className={input} value={autoState || q.to.state} disabled={!!autoState} onChange={(e) => setTo({ state: e.target.value })}>
                  <option value="">Choose…</option>
                  {Object.entries(STATES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                </select></div>
              <div><label className={label} htmlFor="c-phone">Phone</label>
                <input id="c-phone" className={input} value={q.to.phone} onChange={(e) => setTo({ phone: e.target.value })} /></div>
              <div><label className={label} htmlFor="c-email">Email</label>
                <input id="c-email" type="email" className={input} value={q.to.email} onChange={(e) => setTo({ email: e.target.value })} /></div>
            </div>
          </section>

          <section className={card}>
            <h2 className="mb-3 text-sm font-bold text-ink">Items</h2>
            <div className="space-y-3">
              {q.items.map((i, k) => (
                <div key={i.id} className={`rounded-xl border p-3 ${i.rate > 0 ? "border-line" : "border-[#f0c75e] bg-[#fffaf0]"}`}>
                  <div className="flex gap-2">
                    <span className="pt-2 text-sm font-bold text-steel">{k + 1}</span>
                    <textarea aria-label="Description" rows={3} className={input} value={i.description} onChange={(e) => setItem(i.id, { description: e.target.value })} />
                    <button type="button" aria-label={`Remove item ${k + 1}`} onClick={() => set({ items: q.items.filter((x) => x.id !== i.id) })}
                      className="shrink-0 self-start rounded-lg border border-line p-2 text-steel hover:border-red-300 hover:text-red-600"><Trash2 className="size-4" aria-hidden="true" /></button>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 pl-5 sm:grid-cols-[1fr_.6fr_.7fr_1.2fr]">
                    <label className="text-xs text-steel">HSN / SAC<input className={input} value={i.hsn} onChange={(e) => setItem(i.id, { hsn: e.target.value })} /></label>
                    <label className="text-xs text-steel">Qty<input type="number" min={0} step="any" className={input} value={i.qty} onChange={(e) => setItem(i.id, { qty: +e.target.value })} /></label>
                    <label className="text-xs text-steel">Unit<input className={input} value={i.unit} onChange={(e) => setItem(i.id, { unit: e.target.value })} /></label>
                    <label className="text-xs text-steel">Rate (₹, before GST)<input type="number" min={0} step="any" className={input} value={i.rate || ""} placeholder="0" onChange={(e) => setItem(i.id, { rate: +e.target.value })} /></label>
                  </div>
                  <p className="mt-2 pl-5 text-right text-sm text-steel">Amount <b className="text-ink">₹ {inr(t.lines[k])}</b></p>
                </div>
              ))}
            </div>
            <select aria-label="Add an item" className={`${input} mt-3`} value="" onChange={(e) => addItem(e.target.value)}>
              <option value="">+ Add an item…</option>
              <optgroup label="Lab chiller models">{models.map((m) => <option key={m.name} value={`m:${m.name}`}>{m.name}{prefs.rates[m.name] ? ` · last rate ₹ ${inr(prefs.rates[m.name])}` : ""}</option>)}</optgroup>
              <optgroup label="Other products">{products.map((p) => <option key={p.slug} value={`p:${p.slug}`}>{p.name}</option>)}</optgroup>
              <optgroup label="Other"><option value="blank">Blank line (installation, freight, spares…)</option></optgroup>
            </select>

            <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
              <div><label className={label} htmlFor="q-gst">GST rate (%)</label>
                <input id="q-gst" type="number" min={0} step="any" className={input} value={q.gstRate} onChange={(e) => set({ gstRate: +e.target.value })} /></div>
              <div><label className={label} htmlFor="q-tax">Tax</label>
                <select id="q-tax" className={input} value={q.taxMode} onChange={(e) => set({ taxMode: e.target.value as TaxMode })}>
                  <option value="auto">Automatic (from the customer&apos;s state)</option>
                  <option value="intra">CGST + SGST</option>
                  <option value="inter">IGST</option>
                  <option value="none">No GST (export / exempt)</option>
                </select></div>
            </div>
            <p className={`mt-2 text-xs ${t.kind === "gst" ? "text-[#7a5200]" : "text-steel"}`}>{taxNote}</p>
            <p className="mt-3 flex items-baseline justify-between rounded-xl bg-ice px-3 py-2 text-sm text-ink">Grand total <b className="text-lg">₹ {inr(t.grand)}</b></p>
            <label className="mt-3 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={q.showSpecs} onChange={(e) => set({ showSpecs: e.target.checked })} />
              Add the technical specifications of the models quoted
            </label>
          </section>

          <section className={card}>
            <label className={label} htmlFor="q-terms">Terms &amp; conditions (one per line)</label>
            <textarea id="q-terms" rows={7} className={input} value={q.terms} onChange={(e) => set({ terms: e.target.value })} />
            <label className={`${label} mt-3`} htmlFor="q-bank">Bank details (optional)</label>
            <textarea id="q-bank" rows={3} className={input} placeholder={"Bank name, branch\nAccount no.\nIFSC"} value={q.bank} onChange={(e) => set({ bank: e.target.value })} />
            <label className={`${label} mt-3`} htmlFor="q-hsn">Default HSN for chillers</label>
            <input id="q-hsn" className={input} value={prefs.hsn} onChange={(e) => savePrefs({ hsn: e.target.value })} />
            <button type="button" onClick={() => { savePrefs({ terms: q.terms, bank: q.bank }); setNote("These terms and bank details will be used for new quotations."); }}
              className="mt-3 text-sm font-semibold text-brand">Use these terms and bank details for new quotations</button>
          </section>

          <StampPicker stamps={stamps} setStamps={setStamps} stampId={q.stampId} stampMm={q.stampMm} onChange={set} />

          <section className="sticky bottom-0 -mx-4 flex flex-wrap gap-2 border-t border-line bg-ice/95 px-4 py-3 backdrop-blur lg:mx-0 lg:rounded-2xl lg:border">
            <button type="button" onClick={print} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white"><Printer className="size-4" aria-hidden="true" />Print / save PDF</button>
            <button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink"><Save className="size-4" aria-hidden="true" />Save</button>
            <button type="button" onClick={copyToNew} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink"><Copy className="size-4" aria-hidden="true" />Copy to new no.</button>
            <button type="button" onClick={startNew} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink"><FilePlus2 className="size-4" aria-hidden="true" />New</button>
            {note && <p className="w-full text-sm text-steel" role="status">{note}</p>}
          </section>

          {saved.length > 0 && (
            <section className={card}>
              <h2 className="mb-2 text-sm font-bold text-ink">Saved quotations</h2>
              <ul className="divide-y divide-line">
                {saved.map((x) => (
                  <li key={x.no} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <button type="button" className="min-w-0 text-left" onClick={() => { setQ(x.quote); setNote(`Opened ${x.no}.`); }}>
                      <b className="block text-brand hover:underline">{x.no}</b>
                      <span className="block truncate text-steel">{x.quote.to.org || x.quote.to.name || "No customer"} · ₹ {inr(totals(x.quote).grand)}</span>
                    </button>
                    <span className="flex shrink-0 items-center gap-3 text-steel">
                      {new Date(x.savedAt).toLocaleDateString("en-IN")}
                      <button type="button" aria-label={`Delete ${x.no}`} onClick={() => removeSaved(x.no)} className="hover:text-red-600"><Trash2 className="size-4" aria-hidden="true" /></button>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="pb-4 text-xs text-steel">Issuing from the {from.label}. When you save, the rate of each model is remembered for the next quotation.</p>
        </div>

        {/* ───────── the quotation ───────── */}
        <div className="overflow-x-auto lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto print:static print:max-h-none print:overflow-visible">
          <div className="origin-top-left [zoom:.62] sm:[zoom:.8] xl:[zoom:.9] print:[zoom:1]">
            <QuoteDoc q={q} t={t} stamp={pickStamp(stamps, q.stampId)} />
          </div>
        </div>
      </div>
    </div>
  );
}

function QuoteDoc({ q, t, stamp }: { q: Quote; t: ReturnType<typeof totals>; stamp?: Stamp }) {
  const from = issuer(q.from);
  const specs = q.showSpecs ? quotedModels(q) : [];
  const terms = q.terms.split("\n").map((x) => x.trim()).filter(Boolean);
  const th = "px-[2mm] py-[1.8mm] font-semibold";
  const td = "px-[2mm] py-[1.8mm]";
  const small = "text-[7.5pt] font-bold uppercase tracking-[.16em] text-[#234982]";
  return (
    <article className="mx-auto flex min-h-[297mm] w-[210mm] flex-col bg-white px-[14mm] py-[12mm] text-[9pt] text-[#0a1a3f] shadow-[0_20px_60px_-30px_rgba(10,26,63,.45)] print:min-h-[273mm] print:py-0 print:shadow-none">
      <header className="flex items-center justify-between border-b-2 border-[#234982] pb-[4mm]">
        <Image src="/images/logo.png" alt="Rajindra Air Conditioner" width={220} height={60} className="h-auto w-[52mm]" />
        <div className="text-right leading-snug text-[#4a5670]">
          <b className="block text-[18pt] tracking-[.12em] text-[#0a1a3f]">QUOTATION</b>
          <span className="block">No. <b className="text-[#0a1a3f]">{q.no}</b></span>
          <span className="block">Date: {longDate(q.date)}</span>
          <span className="block">Valid until: {longDate(addDays(q.date, q.validDays))}</span>
        </div>
      </header>

      <div className="mt-[5mm] grid grid-cols-2 gap-[8mm] leading-snug">
        <div>
          <p className={small}>From</p>
          <p className="mt-[1mm]"><b>{registrations.firmName}</b></p>
          <p className="text-[#4a5670]">{from.address}</p>
          <p className="mt-[1mm] text-[#4a5670]">GSTIN {from.gstin} · PAN {from.pan}</p>
        </div>
        <div>
          <p className={small}>To</p>
          {q.to.name && <p className="mt-[1mm]">{q.to.name}</p>}
          <p className={q.to.name ? "" : "mt-[1mm]"}><b>{q.to.org || "—"}</b></p>
          {q.to.address && <p className="whitespace-pre-line text-[#4a5670]">{q.to.address}</p>}
          {(q.to.phone || q.to.email) && <p className="text-[#4a5670]">{[q.to.phone, q.to.email].filter(Boolean).join(" · ")}</p>}
          <p className="mt-[1mm] text-[#4a5670]">
            {q.to.gstin && <>GSTIN {q.to.gstin} · </>}
            {t.buyer ? <>Place of supply: {STATES[t.buyer]} ({t.buyer})</> : null}
          </p>
        </div>
      </div>

      {(q.ref || q.subject) && (
        <div className="mt-[5mm] space-y-[1mm]">
          {q.ref && <p><span className="text-[#4a5670]">Your reference:</span> {q.ref}</p>}
          {q.subject && <p><b>Subject: {q.subject}</b></p>}
        </div>
      )}
      {q.intro && <p className="mt-[3mm] whitespace-pre-line leading-relaxed">{q.intro}</p>}

      <table className="mt-[4mm] w-full border-collapse">
        <thead>
          <tr className="bg-[#234982] text-left text-white">
            <th className={`${th} w-[8mm]`}>#</th>
            <th className={th}>Description</th>
            <th className={`${th} w-[19mm]`}>HSN/SAC</th>
            <th className={`${th} w-[16mm] text-right`}>Qty</th>
            <th className={`${th} w-[26mm] text-right`}>Rate (₹)</th>
            <th className={`${th} w-[28mm] text-right`}>Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          {q.items.map((i, k) => {
            const [head, ...rest] = i.description.split("\n");
            return (
              <tr key={i.id} className="break-inside-avoid border-b border-[#e3e8f1] align-top">
                <td className={`${td} text-[#8a94a8]`}>{k + 1}</td>
                <td className={td}><b>{head}</b>{rest.length > 0 && <span className="block whitespace-pre-line text-[8.5pt] text-[#4a5670]">{rest.join("\n")}</span>}</td>
                <td className={td}>{i.hsn}</td>
                <td className={`${td} text-right`}>{i.qty} {i.unit}</td>
                <td className={`${td} text-right tabular-nums`}>{inr(+i.rate || 0)}</td>
                <td className={`${td} text-right tabular-nums`}>{inr(t.lines[k])}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="mt-[3mm] grid break-inside-avoid grid-cols-[1fr_76mm] gap-[6mm]">
        <p className="self-end leading-snug"><span className="text-[#4a5670]">Amount in words:</span><br /><b>{t.words}</b></p>
        <table className="w-full border-collapse">
          <tbody>
            <tr><td className="py-[1mm] text-[#4a5670]">Sub-total</td><td className="py-[1mm] text-right tabular-nums">{inr(t.sub)}</td></tr>
            {t.taxLines.map(([l, v]) => <tr key={l}><td className="py-[1mm] text-[#4a5670]">{l}</td><td className="py-[1mm] text-right tabular-nums">{inr(v)}</td></tr>)}
            {t.roundOff !== 0 && <tr><td className="py-[1mm] text-[#4a5670]">Round off</td><td className="py-[1mm] text-right tabular-nums">{t.roundOff > 0 ? "+" : "−"}{inr(Math.abs(t.roundOff))}</td></tr>}
            <tr className="border-t-2 border-[#234982] text-[11pt]"><td className="pt-[1.5mm] font-bold">Grand total</td><td className="pt-[1.5mm] text-right font-bold tabular-nums">₹ {inr(t.grand)}</td></tr>
          </tbody>
        </table>
      </div>

      {specs.length > 0 && (
        <section className="mt-[6mm] break-inside-avoid">
          <p className={small}>Technical specifications</p>
          <div className="mt-[2mm] grid grid-cols-2 gap-[5mm]">
            {specs.map((m) => (
              <table key={m.name} className="w-full border-collapse text-[8.5pt]">
                <thead><tr><th colSpan={2} className="bg-[#eef2f9] px-[2mm] py-[1.2mm] text-left font-bold">Model {m.name}</th></tr></thead>
                <tbody>
                  {specRows(m).map(([k, v]) => (
                    <tr key={k} className="border-b border-[#e3e8f1]"><td className="px-[2mm] py-[1mm] text-[#4a5670]">{k}</td><td className="px-[2mm] py-[1mm]">{v}</td></tr>
                  ))}
                </tbody>
              </table>
            ))}
          </div>
        </section>
      )}

      {terms.length > 0 && (
        <section className="mt-[6mm] break-inside-avoid">
          <p className={small}>Terms &amp; conditions</p>
          <ol className="mt-[2mm] list-decimal space-y-[1mm] pl-[5mm] text-[8.5pt] leading-snug">
            {terms.map((x, k) => <li key={k}>{x}</li>)}
          </ol>
        </section>
      )}

      {q.bank.trim() && (
        <section className="mt-[5mm] break-inside-avoid">
          <p className={small}>Bank details</p>
          <p className="mt-[1.5mm] whitespace-pre-line text-[8.5pt] leading-snug">{q.bank.trim()}</p>
        </section>
      )}

      <div className="mt-auto break-inside-avoid pt-[8mm]">
        <div className="flex items-end justify-between gap-[8mm]">
          <p className="max-w-[105mm] text-[7.5pt] leading-snug text-[#8a94a8]">We look forward to your order. For any clarification, please call or write to us at the numbers below.</p>
          <Signatory stamp={stamp} mm={q.stampMm ?? DEFAULT_STAMP_MM} />
        </div>
        <DocFooter />
      </div>
    </article>
  );
}
