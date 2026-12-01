"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, Phone, Send, X } from "lucide-react";
import { SUGGESTIONS, WELCOME, answer, type BotLink, type BotReply } from "@/data/chatbot";
import { company } from "@/data/site";

/* Website assistant. Answers come only from the site's own data (src/data/chatbot.ts);
   anything it does not know goes to a phone call / WhatsApp. Runs in the browser, no server. */

type Msg = { from: "bot"; reply: BotReply } | { from: "user"; text: string };

function LinkPill({ l }: { l: BotLink }) {
  const cls = "inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-white px-3 py-1.5 text-[13px] font-semibold text-brand transition hover:border-brand hover:bg-brand hover:text-white";
  const icon = l.href.startsWith("tel:") ? <Phone className="size-3.5" aria-hidden="true" /> : null;
  if (l.href.startsWith("/") && !l.external) return <Link href={l.href} className={cls}>{icon}{l.label}</Link>;
  return <a href={l.href} className={cls} {...(l.external ? { target: "_blank", rel: "noopener" } : {})}>{icon}{l.label}</a>;
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", reply: WELCOME }]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  const ask = (q: string) => {
    const t = q.trim();
    if (!t || typing) return;
    setMsgs((m) => [...m, { from: "user", text: t }]);
    setText("");
    setTyping(true);
    window.setTimeout(() => {
      setMsgs((m) => [...m, { from: "bot", reply: answer(t) }]);
      setTyping(false);
    }, 450);
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="rajindra-chat"
        aria-label={open ? "Close chat" : "Ask a question"}
        className="grid size-12 place-items-center rounded-full bg-navy text-white shadow-[0_14px_30px_-10px_rgba(40,21,110,.8)] transition hover:scale-105"
      >
        {open ? <X className="size-5" aria-hidden="true" /> : <MessageCircle className="size-5" aria-hidden="true" />}
      </button>

      {open && (
        <div
          id="rajindra-chat"
          role="dialog"
          aria-label="Rajindra assistant"
          className="fixed inset-x-3 bottom-3 z-50 flex h-[min(600px,calc(100dvh-24px))] flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-[0_30px_80px_-20px_rgba(10,37,64,.45)] sm:inset-x-auto sm:bottom-5 sm:right-24 sm:h-[min(600px,calc(100dvh-40px))] sm:w-[390px]"
        >
          {/* header */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-navy to-brand px-5 py-4 text-white">
            <span className="grid size-10 place-items-center rounded-full bg-white/15"><MessageCircle className="size-5" aria-hidden="true" /></span>
            <div className="min-w-0 flex-1">
              <p className="font-bold leading-tight">Rajindra assistant</p>
              <p className="text-xs text-white/75">Answers from our website</p>
            </div>
            <button type="button" onClick={() => { setOpen(false); btnRef.current?.focus(); }} aria-label="Close chat" className="grid size-9 place-items-center rounded-full hover:bg-white/15">
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          {/* messages */}
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-ice px-4 py-4" aria-live="polite">
            {msgs.map((m, i) =>
              m.from === "user" ? (
                <div key={i} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-[14px] text-white">{m.text}</div>
              ) : (
                <div key={i} className="max-w-[92%]">
                  <div className={`whitespace-pre-line rounded-2xl rounded-bl-md border px-4 py-3 text-[14px] leading-relaxed text-ink ${m.reply.call ? "border-amber/40 bg-[#fffaf0]" : "border-line bg-white"}`}>
                    {m.reply.text}
                  </div>
                  {m.reply.links && m.reply.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">{m.reply.links.map((l) => <LinkPill key={l.href + l.label} l={l} />)}</div>
                  )}
                </div>
              ),
            )}
            {typing && (
              <div className="inline-flex gap-1 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3" aria-label="Typing">
                {[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-pulse-dot rounded-full bg-steel" style={{ animationDelay: `${d * 0.2}s` }} />)}
              </div>
            )}
          </div>

          {/* suggestions */}
          <div className="flex gap-2 overflow-x-auto border-t border-line bg-white px-4 py-2.5 [scrollbar-width:none]">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => ask(s)} className="shrink-0 rounded-full bg-ice-2 px-3 py-1.5 text-[12.5px] font-medium text-ink transition hover:bg-brand hover:text-white">{s}</button>
            ))}
          </div>

          {/* input */}
          <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex items-center gap-2 border-t border-line bg-white px-3 py-3">
            <label htmlFor="chat-input" className="sr-only">Your question</label>
            <input
              ref={inputRef}
              id="chat-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your question… (Hindi / English)"
              autoComplete="off"
              maxLength={300}
              className="min-w-0 flex-1 rounded-full border border-line bg-ice px-4 py-2.5 text-[16px] text-ink outline-none placeholder:text-steel/70 focus:border-brand sm:text-[14px]"
            />
            <button type="submit" disabled={!text.trim() || typing} aria-label="Send" className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-white transition disabled:opacity-40">
              <Send className="size-4" aria-hidden="true" />
            </button>
          </form>
          <p className="bg-white px-4 pb-3 text-center text-[11px] text-steel">
            Not answered? <a className="font-semibold text-brand underline" href={`tel:${company.phoneTel}`}>Call {company.phoneDisplay}</a>
          </p>
        </div>
      )}
    </>
  );
}
