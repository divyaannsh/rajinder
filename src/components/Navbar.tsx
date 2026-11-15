"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { nav, products } from "@/data/site";

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path.startsWith(href);
}

export default function Navbar() {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[background,box-shadow,border-color] duration-300 ${
        scrolled ? "border-line bg-white/90 shadow-[0_10px_30px_-20px_rgba(7,17,43,.35)] backdrop-blur-xl" : "border-transparent bg-white"
      }`}
    >
      <div className="container-x flex h-[76px] items-center justify-between gap-6">
        <Link href="/" className="shrink-0" aria-label="Rajindra Air Conditioner — home">
          <Image src="/images/logo.png" alt="Rajindra Air Conditioner" width={184} height={45} priority className="h-auto w-[150px] sm:w-[184px]" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) =>
            "children" in item ? (
              <div key={item.href} className="group relative">
                <Link
                  href={item.href}
                  aria-current={isActive(path, item.href) ? "page" : undefined}
                  className={`flex items-center gap-1 rounded-lg px-3.5 py-2 text-[15px] font-medium transition hover:bg-ice ${isActive(path, item.href) ? "text-brand" : "text-ink"}`}
                >
                  {item.label}
                  <ChevronDown className="size-4 transition group-hover:rotate-180" aria-hidden="true" />
                </Link>
                <div className="invisible absolute left-1/2 top-full w-[420px] -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="rounded-2xl border border-line bg-white p-2 shadow-[0_30px_60px_-30px_rgba(7,17,43,.45)]">
                    {products.map((p) => (
                      <Link key={p.slug} href={`/products/${p.slug}/`} className="flex items-center gap-4 rounded-xl p-2.5 transition hover:bg-ice">
                        <span className="keep-white grid size-14 shrink-0 place-items-center rounded-lg border border-line bg-white">
                          <Image src={p.image} alt="" width={56} height={56} className="size-12 object-contain" />
                        </span>
                        <span>
                          <span className="block text-[15px] font-semibold text-ink">{p.name}</span>
                          <span className="block text-[13px] leading-snug text-steel">{p.type}</span>
                        </span>
                      </Link>
                    ))}
                    <Link href="/services/" className="mt-1 flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-brand hover:bg-ice">
                      All industrial cooling solutions <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(path, item.href) ? "page" : undefined}
                className={`rounded-lg px-3.5 py-2 text-[15px] font-medium transition hover:bg-ice ${isActive(path, item.href) ? "text-brand" : "text-ink"}`}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/contact/?type=quote" className="hidden rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(31,79,216,.8)] transition hover:bg-brand-600 sm:inline-flex">
            Get a quotation
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-xl border border-line bg-ice text-ink lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full h-[calc(100dvh-76px)] overflow-y-auto border-t border-line bg-white lg:hidden"
          >
            <nav aria-label="Mobile" className="container-x flex flex-col py-4">
              {nav.map((item) => (
                <div key={item.href} className="border-b border-line">
                  <Link href={item.href} className={`block py-4 text-lg font-semibold ${isActive(path, item.href) ? "text-brand" : "text-ink"}`}>
                    {item.label}
                  </Link>
                  {"children" in item && (
                    <div className="mb-3 grid gap-1 pl-3">
                      {products.map((p) => (
                        <Link key={p.slug} href={`/products/${p.slug}/`} className="py-2 text-[15px] text-steel">{p.name}</Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <Link href="/contact/?type=quote" className="mt-6 rounded-full bg-brand px-6 py-3.5 text-center font-semibold text-white">Get a quotation</Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
