"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Copy, FileDown, FilePlus2, Mail, Plus, Save, Share2, Trash2 } from "lucide-react";
import { models } from "@/data/site";
import {
  PROPOSAL_CURRENT, PROPOSAL_SAVED, applyModel, claimNo, contactItems, emphasis, highlights, lines, newProposal, nextProposalNo, ordering, titleOf,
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
            <p className="text-xs text-steel">One point per line. Text in brackets at the end of a line, like (Durable and rust resistant), prints in bold.</p>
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
const SERIF = { fontFamily: "Cambria, Georgia, 'Times New Roman', serif" };
function Page({ children }: { children: ReactNode }) {
  return (
    <section className="mx-auto flex min-h-[297mm] w-[210mm] flex-col bg-white px-[12.7mm] pt-[6mm] pb-[5mm] text-[10pt] text-[#1a1a1a] shadow-[0_20px_60px_-30px_rgba(10,26,63,.45)]">
      {/* eslint-disable-next-line @next/next/no-img-element -- the letterhead exactly as in the Word file */}
      <img src="/images/docs/letterhead.jpg" alt="Rajindra Airconditioners letterhead" className="mb-[8mm] w-full" />
      <div className="flex-1">{children}</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/docs/certifications-strip.jpg" alt="ISO, CE, MSME and other certifications" className="mx-auto mt-[6mm] w-[85%]" />
      <div className="mt-[1.5mm] grid grid-cols-[23fr_18fr_35fr_24fr] bg-[#1f3864] text-[7.5pt] leading-tight">
        {contactItems().map(([k, v], i) => (
          <div key={k} className={`px-[2.5mm] py-[1.8mm] ${i ? "border-l border-[#5b6e99]" : ""}`}><b className="block text-[#f2c14e]">{k}</b><span className="text-white">{v}</span></div>
        ))}
      </div>
    </section>
  );
}
const Label = ({ children, upper }: { children: ReactNode; upper?: boolean }) => (
  <div style={SERIF} className={`mb-[5mm] inline-block border-[1.5pt] border-[#c9a227] bg-[#1f3864] px-[5mm] py-[1.8mm] text-[15pt] font-bold text-[#f2c14e] ${upper ? "uppercase" : ""}`}>{children}</div>
);
const th = "border border-[#95b3d7] bg-[#4f81bd] px-[2mm] py-[1.2mm] text-center font-bold text-white";
const td = "border border-[#95b3d7] px-[2mm] py-[1mm] align-middle";
const rowFill = (i: number) => (i % 2 ? "bg-[#eef3fa]" : "bg-[#dce6f1]");
const Lines = ({ s }: { s: string }) => <>{lines(s).map((l, i) => <div key={i}>{l}</div>)}</>;
const Rich = ({ s }: { s: string }) => <>{emphasis(s).map((x, i) => (x.bold ? <b key={i} className="text-[#1f3864]">{x.text}</b> : <span key={i}>{x.text}</span>))}</>;
const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];

function Preview({ p }: { p: Proposal }) {
  const attn = [p.to.attention && `Kind Attention: ${p.to.attention}`, p.to.phone && `Cont.: ${p.to.phone}`, p.to.email && `Email: ${p.to.email}`].filter(Boolean).join("     ");
  const contactLines = [p.contact.email, p.contact.phone, p.contact.name && `Mr. ${p.contact.name}`].filter(Boolean) as string[];
  const listRows = (title: string, values: string[]) => values.map((v, i) => (
    <tr key={`${title}${i}`} className={i ? "bg-[#eef3fa]" : "bg-[#b8cce4]"}><td className={td} /><td className={`${td} font-bold`}>{i ? "" : title}</td><td className={`${td} font-bold`}>{v}</td></tr>
  ));
  return (
    <>
      <Page>
        <div className="flex justify-between text-[10pt] text-[#4a5670]"><div>Quotation no<br /><b className="text-[11pt] text-[#1a1a1a]">{p.no}</b></div><div className="text-right">Date:<br /><b className="text-[11pt] text-[#1a1a1a]">{longDate(p.date)}</b></div></div>
        <h2 style={SERIF} className="mx-auto mt-[9mm] max-w-[175mm] text-center text-[20pt] font-bold leading-tight text-[#1f3864]">{titleOf(p)}</h2>
        <div style={SERIF} className="mt-[7mm] text-center text-[16pt] font-bold text-[#1f3864]">To</div>
        {attn && <div style={SERIF} className="mx-auto mt-[2mm] w-[145mm] whitespace-pre border border-[#1f3864] px-[4mm] py-[1.2mm] text-center text-[10pt] font-bold text-[#1f3864]">{attn}</div>}
        <div style={SERIF} className="mt-[5mm] text-center text-[17pt] font-bold text-[#1f3864]">{p.to.org || "Customer name"}</div>
        <div style={SERIF} className="text-center text-[10pt] font-bold"><Lines s={p.to.address} /></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.photo && <img src={p.photo} alt="" className="mx-auto my-[5mm] max-h-[88mm] max-w-[160mm] object-contain" />}
        <div className="mt-[3mm] grid grid-cols-4 border-y-[1pt] border-[#c9a227] bg-[#f5f7fb] text-center">
          {highlights.map(([k, v], i) => <div key={k} className={`px-[2mm] py-[2.5mm] ${i ? "border-l border-[#c8d2e6]" : ""}`}><b className="block text-[9pt] text-[#1f3864]">{k}</b><span className="text-[8pt] text-[#4a5670]">{v}</span></div>)}
        </div>
      </Page>

      <Page>
        <Label>Key Features of Our Chillers</Label>
        {p.features.map((g, i) => (
          <div key={i} className="mb-[3mm]">
            <div className="text-[11pt] font-bold underline">{g.heading}</div>
            <ul className="ml-[7mm] list-[square] text-[9.5pt] marker:text-[#1f3864]">{lines(g.points).map((l, j) => <li key={j}><Rich s={l} /></li>)}</ul>
          </div>
        ))}
      </Page>

      <Page>
        <Label>Scope of Supply</Label>
        <table className="w-full border-collapse text-[9.5pt]">
          <thead><tr><th className={`${th} w-[7%]`} /><th className={`${th} w-[22%]`}>ITEM</th><th className={th}>DESCRIPTION</th><th className={`${th} w-[30%]`}>MAKE</th></tr></thead>
          <tbody>{p.scope.map((r, i) => (
            <tr key={i} className={rowFill(i)}>
              <td className={`${td} text-center font-bold`}>{i + 1}</td><td className={td}>{r.item}</td>
              <td className={td}>{lines(r.description).map((l, j) => <div key={j}>➢&nbsp; {l}</div>)}</td>
              <td className={`${td} font-bold`}><Lines s={r.make} /></td>
            </tr>
          ))}</tbody>
        </table>
        <p className="mt-[2mm] text-[8.5pt] text-[#4a5670]">* Rajindra reserves the right to select component brands of equal or better quality.</p>
      </Page>

      <Page>
        <Label>{`${p.capacity} ${p.product} Technical Datasheet`}</Label>
        <table className="w-full border-collapse text-[9.5pt]">
          <thead><tr><th className={`${th} w-[43%]`}>Product Parameter</th><th className={`${th} w-[14%]`}>Unit</th><th className={th}>{p.model || "Value"}</th></tr></thead>
          <tbody>{p.data.map((r, i) => <tr key={i} className={rowFill(i)}><td className={`${td} font-bold`}>{r.param}</td><td className={td}>{r.unit}</td><td className={`${td} font-bold`}>{r.value}</td></tr>)}</tbody>
        </table>
      </Page>

      <Page>
        <Label upper>Chiller Accessories</Label>
        <p className="mb-[8mm] text-justify text-[10.5pt] leading-relaxed">{p.accessories}</p>
        <Label upper>Safety &amp; Protection</Label>
        <ol className="ml-[8mm] list-decimal text-[10.5pt] leading-relaxed">{lines(p.safety).map((l, i) => <li key={i}>{l}</li>)}</ol>
      </Page>

      <Page>
        <Label>Commercial Terms &amp; Conditions</Label>
        <table className="w-full border-collapse text-[9.5pt]">
          <thead><tr><th className={`${th} w-[9%]`} /><th className={`${th} w-[45%]`}>Product</th><th className={th}>IN RS.</th></tr></thead>
          <tbody>
            <tr className="bg-[#dce6f1] text-[10pt] font-bold"><td className={`${td} text-center`}>A)</td><td className={td}>Best Price of {p.capacity} {p.product}{p.model ? ` (Model ${p.model})` : ""}:</td><td className={td}>{p.price ? `Rs. ${p.price} /- Per Unit` : "Rs. ______ /- Per Unit"}</td></tr>
            {p.terms.map((t, i) => {
              const fill = rowFill(i + 1);
              const notes = lines(t.note ?? "");
              return [
                <tr key={`t${i}`} className={fill}><td className={td} /><td className={td}>{t.label}</td><td className={`${td} font-bold`}>{t.value}</td></tr>,
                notes.length ? <tr key={`n${i}`} className={fill}><td className={`${td} font-bold`}>Note:</td><td className={`${td} text-[8.5pt]`}>{notes.map((l, j) => <div key={j}>{ROMAN[j] ?? j + 1}) {l}</div>)}</td><td className={td} /></tr> : null,
              ];
            })}
            {listRows("Ordering Details", ordering())}
            {listRows("Contact: -", contactLines)}
          </tbody>
        </table>
        <p className="mt-[5mm]">We trust you will find our offer in line with your requirement and look forward to your valued order.</p>
        <p className="mt-[5mm]">Yours faithfully,<br /><b>For Rajindra Air Conditioners</b></p>
        <p className="mt-[14mm]">{p.contact.name ? `(${p.contact.name})` : "Authorised signatory"}</p>
      </Page>
    </>
  );
}
