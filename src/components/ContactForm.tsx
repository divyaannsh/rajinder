"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { company, products } from "@/data/site";

const TYPES = [
  { key: "product", label: "Product enquiry" },
  { key: "quote", label: "Price quote" },
  { key: "service", label: "Service call" },
  { key: "tender", label: "Tender / RFQ" },
  { key: "visit", label: "Factory visit" },
] as const;

type Status = { state: "idle" | "sending" | "ok" | "error"; text?: string };

// Sends each enquiry through FormSubmit (formsubmit.co), which needs no server, so the form works on a
// static host such as Vercel. The code below is FormSubmit's alias for the earlier address,
// sales.rajindraaircon@gmail.com (activated 12 Dec 2026), so the address is not in the request URL. It stays
// until FormSubmit's "Activate Form" link for company.email (sales@rajindraairconditioners.com) has been clicked.
// If company.email changes, put the new address here in place of the code: FormSubmit then emails an
// "Activate Form" link to it, and enquiries are delivered once that has been clicked.
const FORM_ENDPOINT = "https://formsubmit.co/ajax/72f4d2498f82d41ca049dd85e0f3439f";

export default function ContactForm() {
  const params = useSearchParams();
  const [type, setType] = useState<string>("product");
  const [product, setProduct] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [status, setStatus] = useState<Status>({ state: "idle" });

  useEffect(() => {
    const t = params.get("type");
    if (t && TYPES.some((x) => x.key === t)) setType(t);
    const p = params.get("product");
    if (p && products.some((x) => x.slug === p)) setProduct(p);
    const note = params.get("note");
    if (note) setMessage(note.slice(0, 500));
  }, [params]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const label = TYPES.find((x) => x.key === type)?.label ?? "Enquiry";
    const org = String(fd.get("organisation") || "").trim();
    const prod = products.find((x) => x.slug === product)?.name;
    const name = String(fd.get("name") || "").trim();
    const body = {
      name,
      phone: String(fd.get("phone") || ""),
      email: String(fd.get("email") || ""), // FormSubmit sets it as the reply-to address
      enquiry: label,
      organisation: org || "-",
      product: prod || "Not sure yet / other",
      message: String(fd.get("message") || ""),
      _subject: `Website enquiry: ${label}${prod ? ` - ${prod}` : ""} (${name})`,
      _template: "table",
      _honey: String(fd.get("_honey") || ""), // filled in only by spam bots; FormSubmit drops those
    };

    setStatus({ state: "sending" });
    try {
      const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
      const res = await r.json().catch(() => ({}));
      if (!r.ok || String(res.success) !== "true") throw new Error(res.message || String(r.status));
      setStatus({ state: "ok" });
      form.reset();
      setMessage("");
    } catch {
      setStatus({ state: "error", text: `The message could not be sent. Call ${company.phoneDisplay} or email ${company.email}.` });
    }
  }

  const input = "w-full rounded-xl border border-line bg-ice/50 px-4 py-3.5 text-[15px] text-ink outline-none transition placeholder:text-steel/60 focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/15";

  if (status.state === "ok") {
    return (
      <div className="grid place-items-center rounded-3xl border border-line bg-white p-12 text-center" role="status">
        <CheckCircle2 className="size-12 text-emerald-500" aria-hidden="true" />
        <h3 className="mt-4 text-2xl font-bold">Message sent</h3>
        <p className="mt-2 max-w-sm text-steel">We will call you back within working hours ({company.hours}).</p>
        <button type="button" onClick={() => setStatus({ state: "idle" })} className="mt-6 font-semibold text-brand">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 rounded-3xl border border-line bg-white p-[clamp(20px,4vw,36px)] shadow-[0_40px_80px_-50px_rgba(7,17,43,.5)]">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">What do you need?</legend>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <label key={t.key} className="cursor-pointer">
              <input type="radio" name="type" value={t.key} checked={type === t.key} onChange={() => setType(t.key)} className="peer sr-only" />
              <span className="inline-block rounded-full border border-line px-4 py-2 text-sm font-medium transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-brand/30">
                {t.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {/* spam trap: hidden from people, filled in by bots */}
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold">Name<input className={input} name="name" autoComplete="name" required /></label>
        <label className="grid gap-2 text-sm font-semibold">Organisation <span className="sr-only">(optional)</span><input className={input} name="organisation" autoComplete="organization" placeholder="Company, department or PSU" /></label>
        <label className="grid gap-2 text-sm font-semibold">Phone<input className={input} name="phone" type="tel" autoComplete="tel" inputMode="tel" required /></label>
        <label className="grid gap-2 text-sm font-semibold">Email<input className={input} name="email" type="email" autoComplete="email" required /></label>
      </div>
      <label className="grid gap-2 text-sm font-semibold">
        Product <span className="sr-only">(optional)</span>
        <select className={input} value={product} onChange={(e) => setProduct(e.target.value)}>
          <option value="">Not sure yet / other</option>
          {products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-semibold">
        Message
        <textarea className={`${input} min-h-[140px]`} name="message" required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Application, required cooling capacity, site location" />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status.state === "sending"} className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 font-semibold text-white transition hover:bg-brand-600 disabled:opacity-70">
          {status.state === "sending" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {status.state === "sending" ? "Sending…" : "Send enquiry"}
        </button>
        <p role="status" aria-live="polite" className={`text-sm ${status.state === "error" ? "font-semibold text-red-700" : "text-steel"}`}>
          {status.state === "error" ? status.text : "We reply within working hours."}
        </p>
      </div>
    </form>
  );
}
