"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Copy, FileDown, FilePlus2, Mail, Plus, Save, Share2, Trash2 } from "lucide-react";
import { models } from "@/data/site";
import {
  PROPOSAL_CURRENT, PROPOSAL_SAVED, applyModel, claimNo, lines, newProposal, nextProposalNo, ordering, titleOf,
  type Proposal,
} from "@/data/proposal";
import { ToolNav, longDate } from "@/components/docs/DocParts";

/* Detailed quotation maker (Word). Fill in the customer, price and any changes, check the preview,
   then download the .docx or share it. Everything stays in this browser (localStorage). */

type Saved = { no: string; savedAt: string; p: Proposal };

const input = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand";
const area = `${input} min-h-[90px] leading-relaxed`;
const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-steel";
const small = "inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink hover:border-ink";
const icon = "grid size-7 place-items-center rounded-full border border-line bg-white text-steel hover:border-ink hover:text-ink";

const read = <T,>(key: string, fallback: T): T => {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
};

function Section({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group rounded-2xl border border-line bg-white">
      <summary className="cursor-pointer select-none px-4 py-3 text-sm font-bold text-ink">{title}</summary>
      <div className="space-y-3 border-t border-line p-4">{children}</div>
    </details>
  );
}

function Field({ name, children }: { name: string; children: ReactNode }) {
  return <label className="block"><span className={label}>{name}</span>{children}</label>;
}

// Move / delete buttons for a row in an editable list.
function RowTools({ i, n, move, remove }: { i: number; n: number; move: (from: number, to: number) => void; remove: (i: number) => void }) {
  return (
    <div className="flex shrink-0 gap-1">
      <button type="button" className={icon} aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowUp className="size-3.5" /></button>
      <button type="button" className={icon} aria-label="Move down" disabled={i === n - 1} onClick={() => move(i, i + 1)}><ArrowDown className="size-3.5" /></button>
      <button type="button" className={icon} aria-label="Delete row" onClick={() => remove(i)}><Trash2 className="size-3.5" /></button>
    </div>
  );
}

const moved = <T,>(a: T[], from: number, to: number) => { if (to < 0 || to >= a.length) return a; const b = [...a]; const [x] = b.splice(from, 1); b.splice(to, 0, x); return b; };

export default function ProposalTool() {
  const [p, setP] = useState<Proposal | null>(null);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSaved(read<Saved[]>(PROPOSAL_SAVED, []));
    setP(read<Proposal | null>(PROPOSAL_CURRENT, null) ?? newProposal());
  }, []);
  useEffect(() => { if (p) localStorage.setItem(PROPOSAL_CURRENT, JSON.stringify(p)); }, [p]);

  if (!p) return <div className="min-h-screen bg-ice" />;

  const set = (x: Partial<Proposal>) => setP((o) => (o ? { ...o, ...x } : o));
  const setTo = (x: Partial<Proposal["to"]>) => setP((o) => (o ? { ...o, to: { ...o.to, ...x } } : o));
  function list<K extends "features" | "scope" | "data" | "terms">(key: K) {
    type Row = Proposal[K][number];
    const rows = p![key] as Row[];
    return {
      rows,
      edit: (i: number, x: Partial<Row>) => set({ [key]: rows.map((r, j) => (j === i ? { ...r, ...x } : r)) } as Partial<Proposal>),
      move: (from: number, to: number) => set({ [key]: moved(rows, from, to) } as Partial<Proposal>),
      remove: (i: number) => set({ [key]: rows.filter((_, j) => j !== i) } as Partial<Proposal>),
      add: (row: Row) => set({ [key]: [...rows, row] } as Partial<Proposal>),
    };
  }
  const features = list("features"), scope = list("scope"), data = list("data"), terms = list("terms");

  function save() {
    if (!p) return;
    claimNo(p.no, p.date);
    const next = [{ no: p.no, savedAt: new Date().toISOString(), p }, ...saved.filter((x) => x.no !== p.no)];
    setSaved(next);
    localStorage.setItem(PROPOSAL_SAVED, JSON.stringify(next));
    setNote(`Saved ${p.no}.`);
  }
  function startNew() { setP(newProposal()); setNote("New quotation started."); }
  function copyToNew() { if (p) { setP({ ...p, no: nextProposalNo(p.date), to: { org: "", attention: "", phone: "", email: "", address: "" } }); setNote("Copied: same chiller and terms, new number, customer cleared."); } }

  async function makeFile() {
    const { proposalBlob, proposalFileName } = await import("@/lib/proposal-docx");
    return new File([await proposalBlob(p!)], proposalFileName(p!), { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  async function download() {
    setBusy(true); setNote("");
    try {
      save();
      const f = await makeFile();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(f); a.download = f.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setNote(`Downloaded ${f.name}`);
    } catch (e) { setNote(`Could not make the Word file: ${(e as Error).message}`); } finally { setBusy(false); }
  }
  async function share() {
    setBusy(true); setNote("");
    try {
      save();
      const f = await makeFile();
      if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: f.name, text: `Quotation ${p!.no}` });
      else { setNote("Sharing files works on phones (WhatsApp, Gmail…). On a computer, download the file and attach it."); }
    } catch (e) { if ((e as Error).name !== "AbortError") setNote(`Could not share: ${(e as Error).message}`); } finally { setBusy(false); }
  }
  function email() {
    const subject = `Quotation ${p!.no}: ${p!.capacity} ${p!.product}`;
    const body = `Dear ${p!.to.attention || "Sir/Madam"},\n\nThank you for your enquiry. Please find attached our quotation ${p!.no} for ${p!.capacity} ${p!.product}.\n\nRegards,\n${p!.contact.name}\nRajindra Air Conditioners\n${p!.contact.phone}\n${p!.contact.email}`;
    location.href = `mailto:${encodeURIComponent(p!.to.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setNote("Your email app opened. Attach the downloaded Word file before sending.");
  }
  function upload(file?: File) {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => set({ photo: String(r.result) });
    r.readAsDataURL(file);
  }

  return (
    <div className="min-h-screen bg-ice">
      <div className="mx-auto grid max-w-[1500px] gap-6 p-4 lg:grid-cols-[minmax(0,560px)_1fr] lg:p-6">
        <div className="space-y-4">
          <div>
            <ToolNav here="proposal" />
            <h1 className="text-2xl font-bold text-ink">Detailed quotation (Word)</h1>
            <p className="mt-1 text-sm text-steel">Cover, key features, scope of supply, data sheet, safety and commercial terms, on the Rajindra letterhead. Edit anything, then download the Word file or share it. Quotations stay in this browser only.</p>
          </div>

          <div className="sticky top-0 z-10 -mx-1 flex flex-wrap items-center gap-2 bg-ice/95 px-1 py-2 backdrop-blur">
            <button type="button" onClick={download} disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"><FileDown className="size-4" aria-hidden="true" />{busy ? "Making file…" : "Download Word"}</button>
            <button type="button" onClick={share} disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"><Share2 className="size-4" aria-hidden="true" />Share</button>
            <button type="button" onClick={email} className={small}><Mail className="size-3.5" aria-hidden="true" />Email</button>
            <button type="button" onClick={save} className={small}><Save className="size-3.5" aria-hidden="true" />Save</button>
            <button type="button" onClick={copyToNew} className={small}><Copy className="size-3.5" aria-hidden="true" />Copy to new</button>
            <button type="button" onClick={startNew} className={small}><FilePlus2 className="size-3.5" aria-hidden="true" />New</button>
            {note && <p role="status" className="w-full text-xs text-steel">{note}</p>}
          </div>

          <Section title="1. Quotation & chiller" open>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field name="Quotation no"><input className={input} value={p.no} onChange={(e) => set({ no: e.target.value })} /></Field>
              <Field name="Date"><input type="date" className={input} value={p.date} onChange={(e) => set({ date: e.target.value })} /></Field>
              <Field name="Fill from model">
                <select className={input} value={models.some((m) => m.name === p.model) ? p.model : ""} onChange={(e) => e.target.value && setP(applyModel(p, e.target.value))}>
                  <option value="">Custom</option>
                  {models.map((m) => <option key={m.name} value={m.name}>{m.name}</option>)}
                </select>
              </Field>
              <Field name="Model (as printed)"><input className={input} value={p.model} onChange={(e) => set({ model: e.target.value })} /></Field>
              <Field name="Capacity"><input className={input} value={p.capacity} onChange={(e) => set({ capacity: e.target.value })} placeholder="73 TR" /></Field>
              <Field name="Product"><input className={input} value={p.product} onChange={(e) => set({ product: e.target.value })} placeholder="Water-Cooled Screw Brine Chiller" /></Field>
            </div>
            <p className="text-xs text-steel">Title: <b className="text-ink">{titleOf(p)}</b></p>
            <Field name="Cover photo">
              <div className="flex flex-wrap items-center gap-2">
                <select className={`${input} w-auto`} value={p.photo.startsWith("data:") ? "" : p.photo} onChange={(e) => e.target.value && set({ photo: e.target.value })}>
                  <option value="">{p.photo.startsWith("data:") ? "Uploaded photo" : "Choose"}</option>
                  {models.filter((m) => m.photo).map((m) => <option key={m.name} value={m.photo}>{m.name}</option>)}
                </select>
                <label className={`${small} cursor-pointer`}>Upload photo<input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} /></label>
                {p.photo && <button type="button" className={small} onClick={() => set({ photo: "" })}>No photo</button>}
              </div>
            </Field>
            <p className="text-xs text-steel">Changing the model refills the data sheet for that model.</p>
          </Section>

          <Section title="2. Customer" open>
            <Field name="Company"><input className={input} value={p.to.org} onChange={(e) => setTo({ org: e.target.value })} /></Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field name="Kind attention"><input className={input} value={p.to.attention} onChange={(e) => setTo({ attention: e.target.value })} placeholder="Mr. …" /></Field>
              <Field name="Phone"><input className={input} value={p.to.phone} onChange={(e) => setTo({ phone: e.target.value })} /></Field>
              <Field name="Email"><input type="email" className={input} value={p.to.email} onChange={(e) => setTo({ email: e.target.value })} /></Field>
            </div>
            <Field name="Address"><textarea className={area} value={p.to.address} onChange={(e) => setTo({ address: e.target.value })} /></Field>
          </Section>

          <Section title="3. Price & commercial terms" open>
            <Field name="Price per unit (Rs.)"><input className={input} value={p.price} onChange={(e) => set({ price: e.target.value })} placeholder="1,20,000" /></Field>
            {terms.rows.map((t, i) => (
              <div key={i} className="space-y-2 rounded-xl border border-line p-3">
                <div className="flex gap-2">
                  <input className={input} value={t.label} onChange={(e) => terms.edit(i, { label: e.target.value })} aria-label="Term" />
                  <RowTools i={i} n={terms.rows.length} move={terms.move} remove={terms.remove} />
                </div>
                <input className={input} value={t.value} onChange={(e) => terms.edit(i, { value: e.target.value })} aria-label={`${t.label}: value`} />
                <textarea className={`${area} min-h-[50px]`} value={t.note ?? ""} onChange={(e) => terms.edit(i, { note: e.target.value })} placeholder="Notes, one per line (optional)" aria-label={`${t.label}: notes`} />
              </div>
            ))}
            <button type="button" className={small} onClick={() => terms.add({ label: "New term", value: "" })}><Plus className="size-3.5" />Add term</button>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field name="Contact person"><input className={input} value={p.contact.name} onChange={(e) => set({ contact: { ...p.contact, name: e.target.value } })} /></Field>
              <Field name="Contact phone"><input className={input} value={p.contact.phone} onChange={(e) => set({ contact: { ...p.contact, phone: e.target.value } })} /></Field>
              <Field name="Contact email"><input className={input} value={p.contact.email} onChange={(e) => set({ contact: { ...p.contact, email: e.target.value } })} /></Field>
            </div>
          </Section>

          <Section title="4. Technical data sheet">
            {data.rows.map((r, i) => (
              <div key={i} className="flex gap-2">
                <input className={`${input} flex-[3]`} value={r.param} onChange={(e) => data.edit(i, { param: e.target.value })} aria-label="Parameter" />
                <input className={`${input} w-16 flex-none`} value={r.unit} onChange={(e) => data.edit(i, { unit: e.target.value })} aria-label="Unit" />
                <input className={`${input} flex-[3]`} value={r.value} onChange={(e) => data.edit(i, { value: e.target.value })} aria-label="Value" />
                <RowTools i={i} n={data.rows.length} move={data.move} remove={data.remove} />
              </div>
            ))}
            <button type="button" className={small} onClick={() => data.add({ param: "", unit: "—", value: "" })}><Plus className="size-3.5" />Add row</button>
          </Section>

          <Section title="5. Scope of supply">
            {scope.rows.map((r, i) => (
              <div key={i} className="space-y-2 rounded-xl border border-line p-3">
                <div className="flex gap-2">
                  <input className={input} value={r.item} onChange={(e) => scope.edit(i, { item: e.target.value })} aria-label="Item" />
                  <RowTools i={i} n={scope.rows.length} move={scope.move} remove={scope.remove} />
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <textarea className={`${area} min-h-[70px]`} value={r.description} onChange={(e) => scope.edit(i, { description: e.target.value })} placeholder="Description, one per line" aria-label={`${r.item}: description`} />
                  <textarea className={`${area} min-h-[70px]`} value={r.make} onChange={(e) => scope.edit(i, { make: e.target.value })} placeholder="Make, one per line" aria-label={`${r.item}: make`} />
                </div>
              </div>
            ))}
            <button type="button" className={small} onClick={() => scope.add({ item: "", description: "", make: "" })}><Plus className="size-3.5" />Add item</button>
          </Section>

          <Section title="6. Key features">
            {features.rows.map((g, i) => (
              <div key={i} className="space-y-2 rounded-xl border border-line p-3">
                <div className="flex gap-2">
                  <input className={input} value={g.heading} onChange={(e) => features.edit(i, { heading: e.target.value })} aria-label="Heading" />
                  <RowTools i={i} n={features.rows.length} move={features.move} remove={features.remove} />
                </div>
                <textarea className={`${area} min-h-[120px]`} value={g.points} onChange={(e) => features.edit(i, { points: e.target.value })} aria-label={`${g.heading}: points, one per line`} />
              </div>
            ))}
            <button type="button" className={small} onClick={() => features.add({ heading: "New heading", points: "" })}><Plus className="size-3.5" />Add group</button>
          </Section>

          <Section title="7. Accessories, safety & protection">
            <Field name="Chiller accessories"><textarea className={`${area} min-h-[140px]`} value={p.accessories} onChange={(e) => set({ accessories: e.target.value })} /></Field>
            <Field name="Safety & protection (one per line)"><textarea className={`${area} min-h-[180px]`} value={p.safety} onChange={(e) => set({ safety: e.target.value })} /></Field>
          </Section>

          {saved.length > 0 && (
            <Section title={`Saved quotations (${saved.length})`}>
              <ul className="divide-y divide-line">
                {saved.map((s) => (
                  <li key={s.no} className="flex items-center gap-2 py-2 text-sm">
                    <button type="button" className="flex-1 text-left" onClick={() => { setP(s.p); setNote(`Opened ${s.no}.`); }}>
                      <b className="text-ink">{s.no}</b> <span className="text-steel">· {s.p.to.org || "No customer"} · {s.p.capacity} · {longDate(s.p.date)}</span>
                    </button>
                    <button type="button" className={icon} aria-label={`Delete ${s.no}`} onClick={() => { const next = saved.filter((x) => x.no !== s.no); setSaved(next); localStorage.setItem(PROPOSAL_SAVED, JSON.stringify(next)); }}><Trash2 className="size-3.5" /></button>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>

        <div className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-steel">Preview (the Word file follows this layout)</p>
          <div className="origin-top-left space-y-4 [zoom:.55] sm:[zoom:.75] xl:[zoom:.85]">
            <Preview p={p} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Preview: one A4 sheet per section, as in the Word file ───────────── */
function Page({ children }: { children: ReactNode }) {
  return (
    <section className="mx-auto flex min-h-[297mm] w-[210mm] flex-col bg-white px-[13mm] py-[8mm] text-[10pt] text-[#0a1a3f] shadow-[0_20px_60px_-30px_rgba(10,26,63,.45)]">
      {/* eslint-disable-next-line @next/next/no-img-element -- the letterhead exactly as in the Word file */}
      <img src="/images/docs/letterhead.jpg" alt="Rajindra Airconditioners letterhead" className="mb-[8mm] w-full" />
      <div className="flex-1">{children}</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/docs/certifications-strip.jpg" alt="ISO, CE, MSME and other certifications" className="mx-auto mt-[6mm] w-[92%]" />
    </section>
  );
}
const Label = ({ children }: { children: ReactNode }) => <div className="mb-[4mm] inline-block bg-[#1b2a7a] px-[4mm] py-[1.5mm] text-[13pt] font-bold text-white">{children}</div>;
const th = "border border-[#b8c2d6] bg-[#1b2a7a] px-[2mm] py-[1.2mm] text-left font-semibold text-white";
const td = "border border-[#b8c2d6] px-[2mm] py-[1.2mm] align-top";
const Lines = ({ s }: { s: string }) => <>{lines(s).map((l, i) => <div key={i}>{l}</div>)}</>;

function Preview({ p }: { p: Proposal }) {
  const attn = [p.to.attention && `Kind attention: ${p.to.attention}`, p.to.phone && `Contact: ${p.to.phone}`, p.to.email && `Email: ${p.to.email}`].filter(Boolean).join("   ");
  return (
    <>
      <Page>
        <div className="flex justify-between text-[9pt] text-[#4a5670]"><div>Quotation no<br /><b className="text-[11pt] text-[#0a1a3f]">{p.no}</b></div><div className="text-right">Date<br /><b className="text-[11pt] text-[#0a1a3f]">{longDate(p.date)}</b></div></div>
        <h2 className="mx-auto mt-[10mm] max-w-[160mm] text-center text-[18pt] font-bold leading-snug text-[#1b2a7a]">{titleOf(p)}</h2>
        <div className="mt-[8mm] text-center text-[14pt] font-bold">To</div>
        {attn && <div className="mx-auto mt-[3mm] w-fit border border-[#b8c2d6] px-[4mm] py-[1.5mm] text-center text-[9.5pt] font-bold">{attn}</div>}
        <div className="mt-[5mm] text-center text-[16pt] font-bold">{p.to.org || "Customer name"}</div>
        <div className="text-center"><Lines s={p.to.address} /></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.photo && <img src={p.photo} alt="" className="mx-auto mt-[8mm] max-h-[95mm] max-w-[120mm] object-contain" />}
      </Page>

      <Page>
        <Label>Key Features of Our Chillers</Label>
        {p.features.map((g, i) => (
          <div key={i} className="mb-[3mm]">
            <div className="font-bold text-[#1b2a7a]">{g.heading}</div>
            <ul className="ml-[6mm] list-disc text-[9.5pt]">{lines(g.points).map((l, j) => <li key={j}>{l}</li>)}</ul>
          </div>
        ))}
      </Page>

      <Page>
        <Label>Scope of Supply</Label>
        <table className="w-full border-collapse text-[9pt]">
          <thead><tr><th className={th}>#</th><th className={th}>Item</th><th className={th}>Description</th><th className={th}>Make</th></tr></thead>
          <tbody>{p.scope.map((r, i) => <tr key={i}><td className={td}>{i + 1}</td><td className={`${td} font-semibold`}>{r.item}</td><td className={td}><Lines s={r.description} /></td><td className={td}><Lines s={r.make} /></td></tr>)}</tbody>
        </table>
        <p className="mt-[2mm] text-[8.5pt] text-[#4a5670]">* Rajindra reserves the right to select component brands of equal or better quality.</p>
      </Page>

      <Page>
        <Label>{`${p.capacity} ${p.product} Technical Data Sheet`}</Label>
        <table className="w-full border-collapse text-[9pt]">
          <thead><tr><th className={th}>Product parameter</th><th className={th}>Unit</th><th className={th}>{p.model}</th></tr></thead>
          <tbody>{p.data.map((r, i) => <tr key={i} className={i % 2 ? "" : "bg-[#f4f7fb]"}><td className={td}>{r.param}</td><td className={td}>{r.unit}</td><td className={td}>{r.value}</td></tr>)}</tbody>
        </table>
      </Page>

      <Page>
        <Label>Chiller Accessories</Label>
        <p className="mb-[6mm] text-[9.5pt] leading-relaxed">{p.accessories}</p>
        <Label>Safety &amp; Protection</Label>
        <ol className="ml-[6mm] list-decimal text-[9.5pt]">{lines(p.safety).map((l, i) => <li key={i}>{l}</li>)}</ol>
      </Page>

      <Page>
        <Label>Commercial Terms &amp; Conditions</Label>
        <table className="w-full border-collapse text-[9pt]">
          <thead><tr><th className={`${th} w-[42%]`}>Product</th><th className={th}>In Rs.</th></tr></thead>
          <tbody>
            <tr><td className={`${td} font-bold`}>A)&nbsp; Best price of {p.capacity} {p.product}{p.model ? ` (model ${p.model})` : ""}</td><td className={`${td} font-bold`}>{p.price ? `Rs. ${p.price} /- per unit` : "Rs. ______ /- per unit"}</td></tr>
            {p.terms.map((t, i) => (
              <tr key={i}><td className={`${td} bg-[#dce6f5]`}>{t.label}</td><td className={td}><b>{t.value}</b>{lines(t.note ?? "").map((l, j) => <div key={j} className="text-[8.5pt] text-[#4a5670]">{["i", "ii", "iii", "iv", "v", "vi", "vii", "viii"][j] ?? j + 1}) {l}</div>)}</td></tr>
            ))}
            <tr><td className={`${td} bg-[#dce6f5] font-bold`}>Ordering details</td><td className={td}>{ordering().map((l, i) => <div key={i}>{l}</div>)}</td></tr>
            <tr><td className={`${td} bg-[#dce6f5] font-bold`}>Contact</td><td className={td}>{p.contact.name && <div>Mr. {p.contact.name}</div>}<div>{p.contact.phone}</div><div>{p.contact.email}</div></td></tr>
          </tbody>
        </table>
        <p className="mt-[5mm]">We trust you will find our offer in line with your requirement and look forward to your valued order.</p>
        <p className="mt-[5mm]">Yours faithfully,<br /><b>For Rajindra Air Conditioners</b></p>
        <p className="mt-[14mm]">{p.contact.name ? `(${p.contact.name})` : "Authorised signatory"}</p>
      </Page>
    </>
  );
}
