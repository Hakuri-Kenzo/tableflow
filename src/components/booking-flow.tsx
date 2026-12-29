"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Minus, Plus } from "lucide-react";
import { TAKEN, book, getBusy } from "@/lib/bookings";
import { isEmail, isPhone, useForm } from "@/lib/form";
import { hasBackend } from "@/lib/supabase";
import { MAX_GUESTS, RESTAURANT, SERVICES, TABLES, addDays, dayLabel, freeTables, isFree, isOpenOn, isPast, suits, type Busy } from "@/lib/restaurant";
import type { Reservation } from "@/lib/types";
import { cx } from "@/lib/utils";
import { FloorPlan, PlanKey } from "./floor-plan";
import { useToday } from "./home";
import { Ticket } from "./ticket";
import { Button, ButtonLink } from "./ui/button";
import { Field, FormFailure, inputClass } from "./ui/field";
import { LoadError, LoadingRows, Skeleton } from "./ui/states";

export function BookingFlow() {
  const today = useToday();
  return today ? <Flow today={today} /> : <LoadingRows rows={6} />;
}

function Flow({ today }: { today: string }) {
  const params = useSearchParams();
  const last = addDays(today, RESTAURANT.bookAheadDays);
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));
  const asked = params.get("date") ?? "";
  const askedOk = /^\d{4}-\d{2}-\d{2}$/.test(asked) && asked >= today && asked <= last && isOpenOn(asked);

  const [guests, setGuests] = useState(Math.min(MAX_GUESTS, Math.max(1, Number(params.get("guests")) || 2)));
  const [date, setDate] = useState(askedOk ? asked : days.find(isOpenOn)!);
  const [time, setTime] = useState("");
  const [tableId, setTableId] = useState(params.get("table") ?? "");
  const [load, setLoad] = useState<{ date: string; busy: Busy[]; error: string }>({ date: "", busy: [], error: "" });
  const [attempt, setAttempt] = useState(0);
  const [done, setDone] = useState<Reservation | null>(null);
  const planRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let live = true;
    getBusy(date)
      .then((busy) => live && setLoad({ date, busy, error: "" }))
      .catch((e: unknown) => live && setLoad({ date, busy: [], error: e instanceof Error ? e.message : "Unknown problem" }));
    return () => { live = false; };
  }, [date, attempt]);

  const ready = load.date === date && !load.error;
  const busy = ready ? load.busy : [];
  const table = TABLES.find((t) => t.id === tableId);
  const fits = Boolean(table && suits(table, guests));
  const picked = table && fits && time && isFree(table.id, time, busy) ? table : undefined;
  const open = isOpenOn(date);

  const form = useForm({ name: "", email: "", phone: "", notes: "" }, (v) => ({
    ...(v.name.trim().length < 2 && { name: "Enter the name for the booking." }),
    ...(!isEmail(v.email) && { email: "Enter an email address such as name@example.com." }),
    ...(!isPhone(v.phone) && { phone: "Enter a phone number with at least 7 digits." }),
    ...(v.notes.length > 300 && { notes: "Keep this under 300 characters." }),
  }));

  const scrollTo = (ref: React.RefObject<HTMLElement | null>) => requestAnimationFrame(() => ref.current?.scrollIntoView({ block: "start" }));

  if (done)
    return (
      <div className="mx-auto max-w-xl py-6" role="status">
        <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 17 }} className="grid size-16 place-items-center rounded-full bg-lemon"><Check className="size-8" strokeWidth={2.5} aria-hidden /></motion.div>
        <h1 className="mt-6 text-5xl md:text-6xl">Your table is booked</h1>
        <p className="mb-8 mt-4 text-lg text-muted">Keep the code. With your email address, it opens your booking if you need to cancel.{!hasBackend && " This is a demo, so no email is sent and the booking is saved in this browser only."}</p>
        <Ticket booking={done} />
        <div className="mt-7 flex flex-wrap gap-3"><ButtonLink href="/menu/">Read the menu</ButtonLink><ButtonLink href="/booking/" look="outline">See your booking</ButtonLink></div>
      </div>
    );

  return (
    <>
      <h1 className="text-5xl md:text-7xl">Reserve a table</h1>
      <div className="mt-10 grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-10">
          <section aria-labelledby="how-many">
            <h2 id="how-many" className="text-2xl">How many of you?</h2>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-line-strong bg-white p-1">
              <button type="button" aria-label="One fewer guest" disabled={guests <= 1} onClick={() => setGuests(guests - 1)} className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-wash disabled:cursor-default disabled:opacity-30"><Minus className="size-5" aria-hidden /></button>
              <span aria-live="polite" className="min-w-24 text-center font-semibold tabular-nums">{guests} {guests === 1 ? "guest" : "guests"}</span>
              <button type="button" aria-label="One more guest" disabled={guests >= MAX_GUESTS} onClick={() => setGuests(guests + 1)} className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-wash disabled:cursor-default disabled:opacity-30"><Plus className="size-5" aria-hidden /></button>
            </div>
            {guests === MAX_GUESTS && <p className="mt-2 text-sm text-muted">For more than {MAX_GUESTS}, please call {RESTAURANT.phone}.</p>}
          </section>

          <section aria-labelledby="which-day">
            <h2 id="which-day" className="text-2xl">Which day?</h2>
            <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:px-1" role="group" aria-label="Next two weeks">
              {days.map((d) => {
                const on = d === date;
                const shut = !isOpenOn(d);
                const [weekday, day] = dayLabel(d, false).split(/,? /);
                return (
                  <button key={d} type="button" disabled={shut} aria-pressed={on} aria-label={`${dayLabel(d)}${shut ? ", closed" : ""}`} onClick={() => setDate(d)} className={cx("flex min-h-19 min-w-16 flex-col items-center justify-center rounded-2xl border", on ? "border-accent bg-accent text-white" : shut ? "border-transparent text-muted opacity-60" : "cursor-pointer border-line-strong bg-white hover:border-ink")}>
                    <span className="text-sm">{d === today ? "Today" : weekday}</span>
                    <span className="font-display text-2xl leading-tight">{day}</span>
                    {shut && <span className="text-xs">Closed</span>}
                  </button>
                );
              })}
            </div>
            <label className="mt-3 flex flex-wrap items-center gap-3 text-muted">Later
              <input type="date" className={cx(inputClass, "w-auto!")} min={today} max={last} value={date} onChange={(e) => e.target.value >= today && e.target.value <= last && setDate(e.target.value)} />
            </label>
          </section>

          <section aria-labelledby="what-time">
            <h2 id="what-time" className="text-2xl">What time?</h2>
            <p className="mt-1 text-muted">{dayLabel(date)}. The table is yours for two hours.</p>
            {!open ? (
              <p className="mt-4 rounded-2xl bg-wash p-4">We are closed on Mondays. Choose another day.</p>
            ) : load.date === date && load.error ? (
              <div className="mt-4"><LoadError what="the free tables" detail={load.error} onRetry={() => setAttempt(attempt + 1)} /></div>
            ) : !ready ? (
              <Skeleton className="mt-4 h-28" />
            ) : (
              SERVICES.map((s) => {
                const times = s.times.map((t) => ({ t, count: isPast(date, t) ? 0 : freeTables(t, guests, busy).length }));
                return (
                  <fieldset key={s.name} className="mt-5">
                    <legend className="font-semibold">{s.name}</legend>
                    <div className="mt-2 grid grid-cols-4 gap-2">
                      {times.map(({ t, count }) => (
                        <button key={t} type="button" disabled={!count} aria-pressed={time === t} aria-label={`${t}, ${count ? `${count} ${count === 1 ? "table" : "tables"} free` : "not available"}`} onClick={() => { setTime(t); if (window.innerWidth < 1024) scrollTo(planRef); }} className={cx("min-h-14 rounded-2xl border leading-tight tabular-nums", time === t && count ? "border-accent bg-accent text-white" : count ? "cursor-pointer border-line-strong bg-white hover:border-ink" : "border-transparent text-muted line-through opacity-60")}>
                          <span className="block font-semibold">{t}</span>
                          {count > 0 && <span className="text-xs">{count} left</span>}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                );
              })
            )}
          </section>
        </div>

        <section ref={planRef} aria-labelledby="which-table" className="scroll-mt-4">
          <h2 id="which-table" className="text-2xl">Which table?</h2>
          <p className="mb-4 mt-1 min-h-6 text-muted" aria-live="polite">
            {picked ? `Table ${picked.id}: ${picked.about.toLowerCase()}, ${picked.zone.toLowerCase()}, ${picked.seats} seats.` : time ? "Tap a free table." : "Choose a time to see what is free."}
          </p>
          <div className="mx-auto max-w-lg">
            <FloorPlan
              onPick={time ? (t) => { setTableId(t.id); scrollTo(formRef); } : undefined}
              stateOf={(t) => (!suits(t, guests) ? "unsuitable" : time && !isFree(t.id, time, busy) ? "taken" : picked?.id === t.id || (!time && tableId === t.id) ? "chosen" : "free")}
            />
            <PlanKey items={[["free", "Free"], ["chosen", "Yours"], ["taken", "Taken or wrong size"]]} />
          </div>
        </section>
      </div>

      {picked && (
        <motion.section ref={formRef} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} aria-labelledby="who" className="mt-14 scroll-mt-4 rounded-panel bg-white p-6 md:p-10">
          <h2 id="who" className="text-3xl md:text-4xl">Who is it for?</h2>
          <p className="mt-2 text-lg">{dayLabel(date)} at {time}, table {picked.id} for {guests}.</p>
          <form
            noValidate
            className="mt-7 grid gap-5 md:grid-cols-3"
            onSubmit={form.submit(async (v) => {
              try {
                const made = await book({ tableId: picked.id, date, time, guests, name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(), notes: v.notes.trim() });
                setDone(made);
                window.scrollTo(0, 0);
              } catch (e) {
                if (e instanceof Error && e.message === TAKEN) setAttempt((n) => n + 1);
                throw e;
              }
            })}
          >
            {([["name", "Name", "name", "text"], ["email", "Email", "email", "email"], ["phone", "Phone", "tel", "tel"]] as const).map(([key, label, auto, type]) => (
              <Field key={key} {...form.field(key)} label={label}>
                <input {...form.field(key).control} type={type} autoComplete={auto} className={inputClass} value={form.values[key]} onChange={(e) => form.set(key, e.target.value)} />
              </Field>
            ))}
            <Field {...form.field("notes")} label="Allergies or requests (optional)" className="md:col-span-3">
              <textarea {...form.field("notes").control} rows={2} className={inputClass} value={form.values.notes} onChange={(e) => form.set("notes", e.target.value)} />
            </Field>
            <div className="space-y-4 md:col-span-3"><FormFailure message={form.failure} /><Button type="submit" busy={form.busy} className="w-full md:w-auto">Book table {picked.id}</Button></div>
          </form>
        </motion.section>
      )}
    </>
  );
}
