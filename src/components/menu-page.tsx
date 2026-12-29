"use client";

import { useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { menu } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { price } from "@/lib/menu";
import { SECTIONS, type Tag } from "@/lib/types";
import { cx, slugify } from "@/lib/utils";
import { Button } from "./ui/button";
import { Photo } from "./ui/photo";
import { Empty, LoadError, LoadingRows } from "./ui/states";

const FILTERS = [
  { label: "Vegetarian", test: (tags: Tag[]) => tags.includes("Vegetarian") || tags.includes("Vegan") },
  { label: "Vegan", test: (tags: Tag[]) => tags.includes("Vegan") },
  { label: "Gluten free", test: (tags: Tag[]) => tags.includes("Gluten free") },
  { label: "No nuts", test: (tags: Tag[]) => !tags.includes("Contains nuts") },
];

export function MenuPage() {
  const { status, rows, error } = useCollection(menu);
  const [on, setOn] = useState<string[]>([]);
  const shown = rows.filter((m) => FILTERS.every((f) => !on.includes(f.label) || f.test(m.tags))).sort((a, b) => a.position - b.position);
  const sections = SECTIONS.map((s) => [s, shown.filter((m) => m.section === s)] as const).filter(([, items]) => items.length);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 md:px-8">
      <h1 className="text-6xl md:text-8xl">Menu</h1>
      <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Dietary filters">
        {FILTERS.map(({ label }) => (
          <button key={label} type="button" aria-pressed={on.includes(label)} onClick={() => setOn(on.includes(label) ? on.filter((x) => x !== label) : [...on, label])} className={cx("min-h-11 cursor-pointer rounded-full border px-5 font-medium", on.includes(label) ? "border-accent bg-accent text-white" : "border-line-strong bg-white hover:border-ink")}>{label}</button>
        ))}
      </div>
      <p className="mt-4 max-w-prose text-muted">Tell us about allergies when you book. The kitchen handles nuts, fish and gluten, so we cannot promise that any dish is free from traces.</p>

      {status === "loading" && <LoadingRows />}
      {status === "error" && <LoadError what="the menu" detail={error} onRetry={() => menu.reload()} />}
      {status === "ready" && sections.length === 0 && (
        <div className="mt-10"><Empty icon={UtensilsCrossed} title="Nothing fits all of those" body="Remove a filter, or ask us. The kitchen can often adapt a dish."><Button look="outline" onClick={() => setOn([])}>Show the whole menu</Button></Empty></div>
      )}

      {sections.length > 0 && (
        <nav aria-label="Menu sections" className="sticky top-0 z-10 -mx-5 mt-8 overflow-x-auto border-b border-line bg-paper px-5 md:mx-0 md:px-0">
          <ul className="flex gap-6">{sections.map(([s]) => <li key={s}><a href={`#${slugify(s)}`} className="block whitespace-nowrap py-3.5 font-medium underline-offset-8 hover:underline">{s}</a></li>)}</ul>
        </nav>
      )}
      {sections.map(([section, items]) => (
        <section key={section} id={slugify(section)} className="scroll-mt-16 pt-14">
          <h2 className="text-4xl text-accent md:text-5xl">{section}</h2>
          <ul className="mt-6 grid gap-x-14 md:grid-cols-2">
            {items.map((m) => (
              <li key={m.id} className={cx("flex gap-5 border-t border-line py-5", !m.available && "text-muted")}>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-xl md:text-2xl">{m.name}</h3>
                    <p className="font-semibold tabular-nums">{m.available ? price(m.price) : "Not today"}</p>
                  </div>
                  <p className="mt-1.5 text-muted">{m.description}</p>
                  {m.tags.length > 0 && <p className="mt-2 text-sm font-medium">{m.tags.join(", ")}</p>}
                </div>
                {m.image && <Photo src={m.image} alt={m.name} sizes="120px" className={cx("size-24 shrink-0 rounded-2xl md:size-28", !m.available && "opacity-50")} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
