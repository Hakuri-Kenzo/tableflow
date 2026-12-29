import Link from "next/link";
import { HomeMenu, PlanPreview, QuickBook } from "@/components/home";
import { Photo } from "@/components/ui/photo";
import { ButtonLink } from "@/components/ui/button";

export default function HomePage() {
  return (
    <>
      <section className="relative flex min-h-[92svh] flex-col justify-end overflow-hidden bg-ink text-white">
        <Photo src="1559339352-11d035aa65de" alt="Tables under a canvas canopy on a wooden deck beside a lake at dusk" priority className="absolute inset-0 size-full" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(43_17_36/0.92),rgb(43_17_36/0.15)_60%,rgb(43_17_36/0.55))]" />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-24 md:px-8 md:pb-16">
          <h1 className="max-w-3xl text-[clamp(2.9rem,9vw,6.4rem)] leading-[0.98]">Dinner with the lake for company</h1>
          <QuickBook />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-20 md:grid-cols-[1fr_1.05fr] md:gap-16 md:px-8 md:pt-28">
        <div className="md:order-last"><PlanPreview /></div>
        <div>
          <h2 className="text-4xl md:text-6xl">Pick the table, not just the time</h2>
          <p className="mt-5 max-w-prose text-lg text-muted">By the rail for the last of the sun, at the window if it might rain, or beside the kitchen to watch. You see the room as it stands on the night and choose where to sit.</p>
          <div className="mt-8"><ButtonLink href="/book/">Choose your table</ButtonLink></div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-24 md:px-8 md:pt-32"><HomeMenu /></section>

      <section className="mx-auto grid max-w-6xl gap-3 px-5 pt-24 md:grid-cols-[1.6fr_1fr] md:px-8 md:pt-32">
        <Photo src="1517248135467-4c7edcad34c4" alt="Dining room with dark walls, slatted wood screens and round tables" sizes="(min-width: 768px) 60vw, 100vw" className="aspect-[4/3] w-full rounded-panel" />
        <div className="flex flex-col gap-3">
          <Photo src="1414235077428-338989a2e8c0" alt="A plated starter among glasses and candles" sizes="(min-width: 768px) 35vw, 100vw" className="aspect-[4/3] w-full rounded-panel md:flex-1" />
          <div className="rounded-panel bg-lemon p-7">
            <h2 className="text-3xl">Rain or shine</h2>
            <p className="mt-2">If the weather turns, terrace bookings move indoors. We keep enough seats free for it.</p>
            <Link href="/book/" className="mt-3 inline-block py-1.5 font-semibold underline underline-offset-4">Reserve a table</Link>
          </div>
        </div>
      </section>
    </>
  );
}
