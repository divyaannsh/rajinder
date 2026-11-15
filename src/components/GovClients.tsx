import { Atom, FlaskConical, GraduationCap, Landmark, Plane, Rocket } from "lucide-react";
import { govClients } from "@/data/site";
import { Reveal } from "./Motion";

const ICONS = { Atom, FlaskConical, GraduationCap, Landmark, Plane, Rocket };

// Organisations supplied to, shown by name with generic icons (no official logos or emblems).
export default function GovClients({ dark = false }: { dark?: boolean }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {govClients.map((c, i) => {
        const I = ICONS[c.icon];
        return (
          <li key={c.abbr}>
            <Reveal delay={i * 0.05} className={`flex h-full items-center gap-5 rounded-3xl border p-6 ${dark ? "border-white/10 bg-white/[.04]" : "border-line bg-white"}`}>
              <span className={`grid size-14 shrink-0 place-items-center rounded-2xl ${dark ? "bg-sky/10 text-sky" : "bg-navy text-white"}`}>
                <I className="size-7" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className={`block font-display text-2xl font-extrabold leading-none ${dark ? "text-white" : "text-navy"}`}>{c.abbr}</span>
                <span className={`mt-1.5 block font-semibold leading-snug ${dark ? "text-white/90" : "text-ink"}`}>{c.name}</span>
                <span className={`block text-sm ${dark ? "text-white/55" : "text-steel"}`}>{c.parent}</span>
              </span>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
