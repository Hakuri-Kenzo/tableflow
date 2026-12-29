"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { menu } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { MAX_GUESTS, RESTAURANT, addDays, isOpenOn, isoDate } from "@/lib/restaurant";
import { price } from "@/lib/menu";
import { SECTIONS } from "@/lib/types";
import { FloorPlan } from "./floor-plan";
import { Photo } from "./ui/photo";
import { toast } from "./ui/toast";

const never = () => () => {};
/** Today's date is only known in the browser, so the static page starts without it. */
export const useToday = () => useSyncExternalStore(never, () => isoDate(new Date()), () => "");

export function QuickBook() {
  const router = useRouter();
  const today = useToday();
  const [guests, setGuests] = useState(2);
  const [picked, setPicked] = useState("");
  const firstOpen = today && [0, 1, 2, 3, 4, 5, 6].map((d) => addDays(today, d)).find(isOpenOn)!;
  const date = picked || firstOpen;
  const box = "min-h-12 rounded-full border-0 bg-white text-base text-ink";
  return (
    <form
      className="mt-8 flex max-w-2xl flex-wrap gap-2.5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!isOpenOn(date)) return toast("We are closed on Mondays. Choose another day.", "bad");
        router.push(`/book/?guests=${guests}&date=${date}`);
      }}
    >
      <label className="min-w-32 flex-1"><span className="sr-only">Guests</span>
        <select className={`${box} w-full`} value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
          {Array.from({ length: MAX_GUESTS }, (_, i) => <option key={i} value={i + 1}>{i + 1} {i ? "guests" : "guest"}</option>)}
        </select>
      </label>
      <label className="min-w-44 flex-1"><span className="sr-only">Date</span>
        <input type="date" required className={`${box} w-full`} value={date} min={today || undefined} max={today ? addDays(today, RESTAURANT.bookAheadDays) : undefined} onChange={(e) => setPicked(e.target.value)} />
      </label>
      <button type="submit" className="min-h-12 flex-1 cursor-pointer whitespace-nowrap rounded-full bg-lemon px-7 font-semibold text-ink transition-colors hover:bg-white sm:flex-none">See tables</button>
    </form>
  );
}

/** A quiet picture of the room. The real choice happens on the booking page. */
export function PlanPreview() {
  const router = useRouter();
  return <FloorPlan stateOf={(t) => (t.id === "T4" ? "chosen" : "free")} onPick={(t) => router.push(`/book/?guests=${t.seats}&table=${t.id}`)} />;
}

export function HomeMenu() {
  const { rows } = useCollection(menu);
  const pick = SECTIONS.slice(0, 4).map((s) => [s, rows.filter((m) => m.section === s && m.available).sort((a, b) => a.position - b.position).slice(0, 2)] as const).filter(([, dishes]) => dishes.length);
  return (
    <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
      <Photo src="1563379926898-05f4575a45d8" alt="Prawn spaghetti in a black pan" sizes="(min-width: 768px) 40vw, 100vw" className="aspect-square w-full rounded-panel md:aspect-auto md:h-full" />
      <div>
        <h2 className="text-4xl md:text-6xl">On the menu</h2>
        {pick.map(([section, dishes]) => (
          <div key={section} className="mt-8">
            <h3 className="text-xl text-accent">{section}</h3>
            <ul>
              {dishes.map((m) => (
                <li key={m.id} className="flex items-baseline justify-between gap-6 border-b border-line py-3">
                  <span className="text-lg font-medium">{m.name}</span><span className="tabular-nums">{price(m.price)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <Link href="/menu/" className="mt-7 inline-block py-2 font-semibold text-accent underline underline-offset-4">Read the full menu</Link>
      </div>
    </div>
  );
}
