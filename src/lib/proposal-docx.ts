import {
  AlignmentType, BorderStyle, Document, Footer, Header, ImageRun, Packer, Paragraph, ShadingType, TabStopType,
  Table, TableCell, TableLayoutType, TableRow, TextRun, UnderlineType, VerticalAlign, WidthType,
} from "docx";
import { contactItems, emphasis, highlights, lines, ordering, titleOf, type Proposal } from "@/data/proposal";
import { longDate } from "@/components/docs/DocParts";
import { registrations } from "@/data/site";

/* Builds the detailed quotation as a Word file (.docx) in the browser, in the layout the client chose:
   serif titles, navy section labels with gold lettering, blue table headers over light-blue rows, and a
   navy contact band at the foot of every page. Rajindra's own letterhead stays at the top of each page
   and the certification strip at the bottom, both exactly as in the company's Word quotation. */

const NAVY = "1F3864"; // section labels, titles, footer band
const GOLD = "F2C14E"; // lettering on navy
const GOLD_LINE = "C9A227";
const BLUE = "4F81BD"; // table header
const ROW = "DCE6F1"; // light-blue rows
const ROW2 = "EEF3FA";
const BAND = "B8CCE4"; // "Ordering details" / "Contact" rows
const EDGE = "95B3D7"; // table borders
const INK = "1A1A1A";
const MUTED = "4A5670";
const SANS = "Calibri";
const SERIF = "Cambria";
const W = 10466; // A4 width 11906 twips minus 2 × 720 margins
const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];

type Align = (typeof AlignmentType)[keyof typeof AlignmentType];
type RunOpts = { bold?: boolean; size?: number; color?: string; italics?: boolean; serif?: boolean; underline?: boolean };
const run = (text: string, o: RunOpts = {}) =>
  new TextRun({ text, font: o.serif ? SERIF : SANS, bold: o.bold, italics: o.italics, size: o.size ?? 20, color: o.color ?? INK, underline: o.underline ? { type: UnderlineType.SINGLE } : undefined });
const para = (text: string, o: RunOpts & { align?: Align; after?: number; before?: number } = {}) =>
  new Paragraph({ alignment: o.align, spacing: { before: o.before ?? 0, after: o.after ?? 80 }, children: [run(text, o)] });
// A line whose closing "(…)" is printed bold, as in the chosen layout's feature list.
const rich = (text: string, size: number) => emphasis(text).map((s) => run(s.text, { size, bold: s.bold, color: s.bold ? NAVY : INK }));

const line = (color: string, size = 4) => ({ style: BorderStyle.SINGLE, size, color });
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: none, bottom: none, left: none, right: none };
const grid = { top: line(EDGE), bottom: line(EDGE), left: line(EDGE), right: line(EDGE) };
const shade = (fill?: string) => (fill ? { type: ShadingType.CLEAR, color: "auto", fill } : undefined);

type CellOpts = { width: number; head?: boolean; fill?: string; bold?: boolean; size?: number; align?: Align; color?: string };
function cell(content: string | Paragraph[], o: CellOpts) {
  const size = o.size ?? 19;
  const children = typeof content === "string"
    ? (lines(content).length ? lines(content) : [""]).map((l) => para(l, { bold: o.bold || o.head, size, color: o.head ? "FFFFFF" : o.color, align: o.align ?? (o.head ? AlignmentType.CENTER : undefined), after: 10 }))
    : content;
  return new TableCell({
    children,
    width: { size: o.width, type: WidthType.DXA },
    borders: grid,
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 50, bottom: 50, left: 110, right: 110 },
    shading: shade(o.head ? BLUE : o.fill),
  });
}
const table = (widths: number[], rows: TableRow[], width = W, alignment?: Align) =>
  new Table({ layout: TableLayoutType.FIXED, width: { size: width, type: WidthType.DXA }, columnWidths: widths, alignment, rows });

// A section title: navy box, gold serif lettering, thin gold edge, sized to its text.
function label(text: string, pageBreak = true, upper = false) {
  const t = upper ? text.toUpperCase() : text;
  const w = Math.min(W, 900 + t.length * (upper ? 215 : 190));
  const gold = line(GOLD_LINE, 12);
  return [
    ...(pageBreak ? [new Paragraph({ pageBreakBefore: true, spacing: { after: 0 }, children: [] })] : []),
    table([w], [new TableRow({ children: [new TableCell({
      width: { size: w, type: WidthType.DXA },
      borders: { top: gold, bottom: gold, left: gold, right: gold },
      shading: shade(NAVY),
      margins: { top: 90, bottom: 90, left: 220, right: 220 },
      children: [para(t, { bold: true, size: 30, color: GOLD, serif: true, after: 0 })],
    })] })], w),
    para("", { after: 160 }),
  ];
}

async function bytes(src: string) {
  return new Uint8Array(await (await fetch(src)).arrayBuffer());
}

// Word cannot show WebP, so photos go through a canvas and become JPEG.
async function photoJpeg(src: string): Promise<{ data: Uint8Array; w: number; h: number } | null> {
  if (!src) return null;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;
  try { await img.decode(); } catch { return null; }
  const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * scale);
  c.height = Math.round(img.naturalHeight * scale);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92));
  if (!blob) return null;
  return { data: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height };
}

// The navy contact band printed under the certification strip on every page.
function contactBand() {
  const cw = [2400, 1900, 3666, 2500];
  const sep = line("5B6E99", 4);
  return table(cw, [new TableRow({ children: contactItems().map(([k, v], i) => new TableCell({
    width: { size: cw[i], type: WidthType.DXA },
    borders: { ...noBorders, left: i ? sep : none },
    shading: shade(NAVY),
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 70, bottom: 70, left: 140, right: 100 },
    children: [para(k, { bold: true, size: 15, color: GOLD, after: 0 }), para(v, { size: 15, color: "FFFFFF", after: 0 })],
  })) })]);
}

export async function proposalBlob(p: Proposal): Promise<Blob> {
  const [letterhead, strip, photo] = await Promise.all([
    bytes("/images/docs/letterhead.jpg"), bytes("/images/docs/certifications-strip.jpg"), photoJpeg(p.photo),
  ]);

  // ── 1. Cover ──
  const tabs = [{ type: TabStopType.RIGHT, position: W }];
  const meta = [
    new Paragraph({ tabStops: tabs, spacing: { after: 0 }, children: [run("Quotation no", { size: 20, color: MUTED }), run("\tDate:", { size: 20, color: MUTED })] }),
    new Paragraph({ tabStops: tabs, spacing: { after: 80 }, children: [run(p.no, { bold: true, size: 22 }), run(`\t${longDate(p.date)}`, { bold: true, size: 22 })] }),
  ];
  const attn = [p.to.attention && `Kind Attention: ${p.to.attention}`, p.to.phone && `Cont.: ${p.to.phone}`, p.to.email && `Email: ${p.to.email}`].filter(Boolean).join("     ");
  const pw = photo ? Math.min(600, (photo.w / photo.h) * 330) : 0;
  const hw = W / 4;
  const cover = [
    ...meta,
    para(titleOf(p), { bold: true, serif: true, size: 40, align: AlignmentType.CENTER, color: NAVY, before: 360, after: 300 }),
    para("To", { bold: true, serif: true, size: 32, align: AlignmentType.CENTER, color: NAVY, after: 100 }),
    ...(attn ? [table([8200], [new TableRow({ children: [new TableCell({
      width: { size: 8200, type: WidthType.DXA },
      borders: { top: line(NAVY, 8), bottom: line(NAVY, 8), left: line(NAVY, 8), right: line(NAVY, 8) },
      margins: { top: 60, bottom: 60, left: 140, right: 140 },
      children: [para(attn, { bold: true, serif: true, size: 20, align: AlignmentType.CENTER, color: NAVY, after: 0 })],
    })] })], 8200, AlignmentType.CENTER)] : []),
    para(p.to.org || "Customer name", { bold: true, serif: true, size: 34, align: AlignmentType.CENTER, color: NAVY, before: 220, after: 80 }),
    ...lines(p.to.address).map((l) => para(l, { bold: true, serif: true, size: 20, align: AlignmentType.CENTER, after: 10 })),
    ...(photo ? [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 200, after: 200 }, children: [new ImageRun({ type: "jpg", data: photo.data, transformation: { width: Math.round(pw), height: Math.round(pw * (photo.h / photo.w)) } })] })] : []),
    // highlights band, as under the cover photo in the chosen layout
    table([hw, hw, hw, hw], [new TableRow({ children: highlights.map(([k, v], i) => new TableCell({
      width: { size: hw, type: WidthType.DXA },
      borders: { top: line(GOLD_LINE, 8), bottom: line(GOLD_LINE, 8), left: i ? line("C8D2E6") : none, right: none },
      shading: shade("F5F7FB"),
      margins: { top: 90, bottom: 90, left: 120, right: 120 },
      children: [para(k, { bold: true, size: 18, color: NAVY, align: AlignmentType.CENTER, after: 10 }), para(v, { size: 16, color: MUTED, align: AlignmentType.CENTER, after: 0 })],
    })) })]),
  ];

  // ── 2. Key features ──
  const features = [
    ...label("Key Features of Our Chillers"),
    ...p.features.flatMap((g) => [
      para(g.heading, { bold: true, size: 22, underline: true, after: 40 }),
      ...lines(g.points).map((l) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 30 }, children: rich(l, 19) })),
      para("", { after: 80 }),
    ]),
  ];

  // ── 3. Scope of supply ──
  const sw = [700, 2300, 4366, 3100];
  const arrows = (s: string) => (lines(s).length ? lines(s) : [""]).map((l) => para(l ? `➢  ${l}` : "", { size: 19, after: 10 }));
  const scope = [
    ...label("Scope of Supply"),
    table(sw, [
      new TableRow({ tableHeader: true, children: ["", "ITEM", "DESCRIPTION", "MAKE"].map((h, i) => cell(h, { width: sw[i], head: true })) }),
      ...p.scope.map((r, i) => {
        const fill = i % 2 ? ROW2 : ROW;
        return new TableRow({ cantSplit: true, children: [
          cell(String(i + 1), { width: sw[0], fill, bold: true, align: AlignmentType.CENTER }),
          cell(r.item, { width: sw[1], fill }),
          cell(arrows(r.description), { width: sw[2], fill }),
          cell(r.make, { width: sw[3], fill, bold: true }),
        ] });
      }),
    ]),
    para("* Rajindra reserves the right to select component brands of equal or better quality.", { size: 17, color: MUTED, before: 80 }),
  ];

  // ── 4. Technical data sheet ──
  const dw = [4500, 1500, 4466];
  const data = [
    ...label(`${p.capacity} ${p.product} Technical Datasheet`.trim()),
    table(dw, [
      new TableRow({ tableHeader: true, children: ["Product Parameter", "Unit", p.model || "Value"].map((h, i) => cell(h, { width: dw[i], head: true })) }),
      ...p.data.map((r, i) => {
        const fill = i % 2 ? ROW2 : ROW;
        return new TableRow({ cantSplit: true, children: [
          cell(r.param, { width: dw[0], fill, bold: true }), cell(r.unit, { width: dw[1], fill }), cell(r.value, { width: dw[2], fill, bold: true }),
        ] });
      }),
    ]),
  ];

  // ── 5. Accessories, safety & protection ──
  const safety = [
    ...label("Chiller Accessories", true, true),
    new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 360, line: 300 }, children: [run(p.accessories, { size: 21 })] }),
    ...label("Safety & Protection", false, true),
    ...lines(p.safety).map((l, i) => new Paragraph({
      indent: { left: 560, hanging: 400 }, tabStops: [{ type: TabStopType.LEFT, position: 560 }], spacing: { after: 50 },
      children: [run(`${i + 1}.\t`, { size: 21 }), run(l, { size: 21 })],
    })),
  ];

  // ── 6. Commercial terms ──
  const cw = [900, 4700, 4866];
  const row = (cells: TableCell[]) => new TableRow({ cantSplit: true, children: cells });
  let shadeNo = 1;
  const next = () => (shadeNo++ % 2 ? ROW2 : ROW);
  const termRows = p.terms.flatMap((t) => {
    const fill = next();
    const notes = lines(t.note ?? "");
    return [
      row([cell("", { width: cw[0], fill }), cell(t.label, { width: cw[1], fill }), cell(t.value, { width: cw[2], fill, bold: true })]),
      ...(notes.length ? [row([
        cell("Note:", { width: cw[0], fill, bold: true }),
        cell(notes.map((l, i) => para(`${ROMAN[i] ?? i + 1}) ${l}`, { size: 18, after: 20 })), { width: cw[1], fill }),
        cell("", { width: cw[2], fill }),
      ])] : []),
    ];
  });
  const listRows = (title: string, values: string[]) => values.map((v, i) => row([
    cell("", { width: cw[0], fill: i ? ROW2 : BAND }),
    cell(i ? "" : title, { width: cw[1], fill: i ? ROW2 : BAND, bold: true }),
    cell(v, { width: cw[2], fill: i ? ROW2 : BAND, bold: true }),
  ]));
  const contactLines = [p.contact.email, p.contact.phone, p.contact.name && `Mr. ${p.contact.name}`].filter(Boolean) as string[];
  const commercial = [
    ...label("Commercial Terms & Conditions"),
    table(cw, [
      new TableRow({ tableHeader: true, children: [cell("", { width: cw[0], head: true }), cell("Product", { width: cw[1], head: true }), cell("IN RS.", { width: cw[2], head: true })] }),
      row([
        cell("A)", { width: cw[0], fill: ROW, bold: true, align: AlignmentType.CENTER }),
        cell(`Best Price of ${p.capacity} ${p.product}${p.model ? ` (Model ${p.model})` : ""}:`, { width: cw[1], fill: ROW, bold: true, size: 20 }),
        cell(p.price ? `Rs. ${p.price} /- Per Unit` : "Rs. ______ /- Per Unit", { width: cw[2], fill: ROW, bold: true, size: 20 }),
      ]),
      ...termRows,
      ...listRows("Ordering Details", ordering()),
      ...listRows("Contact: -", contactLines),
    ]),
    para("We trust you will find our offer in line with your requirement and look forward to your valued order.", { size: 20, before: 240, after: 240 }),
    para("Yours faithfully,", { size: 20, after: 40 }),
    para(`For ${registrations.firmName}`, { bold: true, size: 20, after: 600 }),
    para(p.contact.name ? `(${p.contact.name})` : "Authorised signatory", { size: 20 }),
  ];

  const doc = new Document({
    creator: registrations.firmName,
    title: `${p.no} ${titleOf(p)}`,
    styles: { default: { document: { run: { font: SANS, size: 20 } } } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1900, bottom: 2100, left: 720, right: 720, header: 360, footer: 300 } } },
      headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: "jpg", data: letterhead, transformation: { width: 690, height: 62 } })] })] }) },
      footers: { default: new Footer({ children: [
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new ImageRun({ type: "jpg", data: strip, transformation: { width: 600, height: 37 } })] }),
        contactBand(),
      ] }) },
      children: [...cover, ...features, ...scope, ...data, ...safety, ...commercial],
    }],
  });
  return Packer.toBlob(doc);
}

export const proposalFileName = (p: Proposal) =>
  `${p.no.replace(/\//g, "-")} Quotation ${p.capacity} ${p.product}${p.to.org ? ` ${p.to.org}` : ""}`.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim() + ".docx";
