import {
  AlignmentType, BorderStyle, Document, Footer, Header, ImageRun, Packer, Paragraph, ShadingType, TabStopType,
  Table, TableCell, TableLayoutType, TableRow, TextRun, VerticalAlign, WidthType,
} from "docx";
import { lines, ordering, titleOf, type Proposal } from "@/data/proposal";
import { longDate } from "@/components/docs/DocParts";
import { registrations } from "@/data/site";

/* Builds the detailed quotation as a Word file (.docx) in the browser.
   Every page carries Rajindra's letterhead at the top and the certification strip at the bottom,
   both exactly as in the company's own Word quotation. */

const NAVY = "1B2A7A";
const LIGHT = "DCE6F5";
const GREY = "B8C2D6";
const FONT = "Calibri";
const W = 10466;
const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"]; // A4 width 11906 twips minus 2 × 720 margins

const run = (text: string, o: { bold?: boolean; size?: number; color?: string; italics?: boolean } = {}) =>
  new TextRun({ text, font: FONT, bold: o.bold, italics: o.italics, size: o.size ?? 20, color: o.color });
const para = (text: string, o: { bold?: boolean; size?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; after?: number; color?: string } = {}) =>
  new Paragraph({ alignment: o.align, spacing: { after: o.after ?? 80 }, children: [run(text, o)] });
const bullet = (text: string) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 40 }, children: [run(text, { size: 19 })] });

const border = { style: BorderStyle.SINGLE, size: 4, color: GREY };
const borders = { top: border, bottom: border, left: border, right: border };
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };

function cell(content: string | Paragraph[], o: { width: number; head?: boolean; fill?: string; bold?: boolean; span?: number } = { width: 0 }) {
  const children = typeof content === "string"
    ? lines(content).length ? lines(content).map((l) => para(l, { bold: o.bold || o.head, size: 19, color: o.head ? "FFFFFF" : undefined, after: 20 })) : [para("")]
    : content;
  return new TableCell({
    children,
    columnSpan: o.span,
    width: { size: o.width, type: WidthType.DXA },
    borders,
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    shading: o.head ? { type: ShadingType.CLEAR, color: "auto", fill: NAVY } : o.fill ? { type: ShadingType.CLEAR, color: "auto", fill: o.fill } : undefined,
  });
}

// A section title as a navy label, like the chosen layout's headings.
function label(text: string, pageBreak = true) {
  return [
    ...(pageBreak ? [new Paragraph({ pageBreakBefore: true, spacing: { after: 0 }, children: [] })] : []),
    new Table({
      layout: TableLayoutType.FIXED,
      width: { size: 5200, type: WidthType.DXA },
      columnWidths: [5200],
      rows: [new TableRow({ children: [new TableCell({
        width: { size: 5200, type: WidthType.DXA },
        borders: { top: none, bottom: none, left: none, right: none },
        shading: { type: ShadingType.CLEAR, color: "auto", fill: NAVY },
        margins: { top: 80, bottom: 80, left: 160, right: 160 },
        children: [para(text, { bold: true, size: 26, color: "FFFFFF", after: 0 })],
      })] })],
    }),
    para("", { after: 120 }),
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
  const scale = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * scale);
  c.height = Math.round(img.naturalHeight * scale);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.9));
  if (!blob) return null;
  return { data: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height };
}

export async function proposalBlob(p: Proposal): Promise<Blob> {
  const [letterhead, strip, photo] = await Promise.all([
    bytes("/images/docs/letterhead.jpg"), bytes("/images/docs/certifications-strip.jpg"), photoJpeg(p.photo),
  ]);

  // ── 1. Cover ──
  // "Quotation no" on the left, "Date" on the right, on one line with a right tab stop
  const tabs = [{ type: TabStopType.RIGHT, position: W }];
  const meta = [
    new Paragraph({ tabStops: tabs, spacing: { after: 0 }, children: [run("Quotation no", { size: 18, color: "4A5670" }), new TextRun({ text: "\tDate", font: FONT, size: 18, color: "4A5670" })] }),
    new Paragraph({ tabStops: tabs, spacing: { after: 80 }, children: [run(p.no, { bold: true, size: 22 }), new TextRun({ text: `\t${longDate(p.date)}`, font: FONT, bold: true, size: 22 })] }),
  ];
  const attn = [p.to.attention && `Kind attention: ${p.to.attention}`, p.to.phone && `Contact: ${p.to.phone}`, p.to.email && `Email: ${p.to.email}`].filter(Boolean).join("     ");
  const pw = photo ? Math.min(430, (photo.w / photo.h) * 330) : 0;
  const cover = [
    ...meta,
    para("", { after: 240 }),
    para(titleOf(p), { bold: true, size: 36, align: AlignmentType.CENTER, color: NAVY, after: 360 }),
    para("To", { bold: true, size: 28, align: AlignmentType.CENTER, after: 120 }),
    ...(attn ? [new Table({
      layout: TableLayoutType.FIXED, width: { size: 8000, type: WidthType.DXA }, columnWidths: [8000], alignment: AlignmentType.CENTER,
      rows: [new TableRow({ children: [new TableCell({ width: { size: 8000, type: WidthType.DXA }, borders, margins: { top: 60, bottom: 60, left: 120, right: 120 }, children: [para(attn, { bold: true, size: 19, align: AlignmentType.CENTER, after: 0 })] })] })],
    }), para("", { after: 160 })] : []),
    para(p.to.org || "Customer name", { bold: true, size: 32, align: AlignmentType.CENTER, after: 80 }),
    ...lines(p.to.address).map((l) => para(l, { size: 20, align: AlignmentType.CENTER, after: 20 })),
    para("", { after: 200 }),
    ...(photo ? [new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: "jpg", data: photo.data, transformation: { width: Math.round(pw), height: Math.round(pw * (photo.h / photo.w)) } })] })] : []),
  ];

  // ── 2. Key features ──
  const features = [
    ...label("Key Features of Our Chillers"),
    ...p.features.flatMap((g) => [para(g.heading, { bold: true, size: 22, color: NAVY, after: 60 }), ...lines(g.points).map(bullet), para("", { after: 60 })]),
  ];

  // ── 3. Scope of supply ──
  const sw = [600, 2600, 4266, 3000];
  const scope = [
    ...label("Scope of Supply"),
    new Table({
      layout: TableLayoutType.FIXED, width: { size: W, type: WidthType.DXA }, columnWidths: sw,
      rows: [
        new TableRow({ tableHeader: true, children: ["#", "Item", "Description", "Make"].map((h, i) => cell(h, { width: sw[i], head: true })) }),
        ...p.scope.map((r, i) => new TableRow({ children: [
          cell(String(i + 1), { width: sw[0] }), cell(r.item, { width: sw[1], bold: true }), cell(r.description, { width: sw[2] }), cell(r.make, { width: sw[3] }),
        ] })),
      ],
    }),
    para("* Rajindra reserves the right to select component brands of equal or better quality.", { size: 17, color: "4A5670" }),
  ];

  // ── 4. Technical data sheet ──
  const dw = [4600, 1400, 4466];
  const data = [
    ...label(`${p.capacity} ${p.product} Technical Data Sheet`.trim()),
    new Table({
      layout: TableLayoutType.FIXED, width: { size: W, type: WidthType.DXA }, columnWidths: dw,
      rows: [
        new TableRow({ tableHeader: true, children: ["Product parameter", "Unit", p.model].map((h, i) => cell(h, { width: dw[i], head: true })) }),
        ...p.data.map((r, i) => new TableRow({ children: [
          cell(r.param, { width: dw[0], fill: i % 2 ? undefined : "F4F7FB" }), cell(r.unit, { width: dw[1], fill: i % 2 ? undefined : "F4F7FB" }), cell(r.value, { width: dw[2], fill: i % 2 ? undefined : "F4F7FB" }),
        ] })),
      ],
    }),
  ];

  // ── 5. Accessories, safety & protection ──
  const safety = [
    ...label("Chiller Accessories"),
    para(p.accessories, { size: 20, after: 240 }),
    ...label("Safety & Protection", false),
    ...lines(p.safety).map((l, i) => new Paragraph({ spacing: { after: 50 }, children: [run(`${i + 1}. `, { bold: true, size: 19 }), run(l, { size: 19 })] })),
  ];

  // ── 6. Commercial terms ──
  const cw = [4400, 6066];
  const priceRow = new TableRow({ children: [
    cell(`A)  Best price of ${p.capacity} ${p.product}${p.model ? ` (model ${p.model})` : ""}`, { width: cw[0], bold: true }),
    cell(p.price ? `Rs. ${p.price} /- per unit` : "Rs. ______ /- per unit", { width: cw[1], bold: true }),
  ] });
  const termRows = p.terms.map((t) => new TableRow({ children: [
    cell(t.label, { width: cw[0], fill: LIGHT }),
    cell([para(t.value, { bold: true, size: 19, after: t.note ? 40 : 20 }), ...lines(t.note ?? "").map((l, i) => para(`${ROMAN[i] ?? i + 1}) ${l}`, { size: 17, color: "4A5670", after: 20 }))], { width: cw[1] }),
  ] }));
  const contactLines = [p.contact.name && `Mr. ${p.contact.name}`, p.contact.phone, p.contact.email].filter(Boolean).join("\n");
  const commercial = [
    ...label("Commercial Terms & Conditions"),
    new Table({
      layout: TableLayoutType.FIXED, width: { size: W, type: WidthType.DXA }, columnWidths: cw,
      rows: [
        new TableRow({ tableHeader: true, children: [cell("Product", { width: cw[0], head: true }), cell("In Rs.", { width: cw[1], head: true })] }),
        priceRow,
        ...termRows,
        new TableRow({ children: [cell("Ordering details", { width: cw[0], fill: LIGHT, bold: true }), cell(ordering().join("\n"), { width: cw[1] })] }),
        new TableRow({ children: [cell("Contact", { width: cw[0], fill: LIGHT, bold: true }), cell(contactLines, { width: cw[1] })] }),
      ],
    }),
    para("", { after: 200 }),
    para("We trust you will find our offer in line with your requirement and look forward to your valued order.", { size: 20, after: 240 }),
    para("Yours faithfully,", { size: 20, after: 40 }),
    para(`For ${registrations.firmName}`, { bold: true, size: 20, after: 600 }),
    para(p.contact.name ? `(${p.contact.name})` : "Authorised signatory", { size: 20 }),
  ];

  const doc = new Document({
    creator: "Rajindra Air Conditioners",
    title: `${p.no} ${titleOf(p)}`,
    styles: { default: { document: { run: { font: FONT, size: 20 } } } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1900, bottom: 1300, left: 720, right: 720, header: 360, footer: 360 } } },
      headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: "jpg", data: letterhead, transformation: { width: 690, height: 62 } })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: "jpg", data: strip, transformation: { width: 640, height: 40 } })] })] }) },
      children: [...cover, ...features, ...scope, ...data, ...safety, ...commercial],
    }],
  });
  return Packer.toBlob(doc);
}

export const proposalFileName = (p: Proposal) =>
  `${p.no.replace(/\//g, "-")} Quotation ${p.capacity} ${p.product}${p.to.org ? ` ${p.to.org}` : ""}`.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim() + ".docx";
