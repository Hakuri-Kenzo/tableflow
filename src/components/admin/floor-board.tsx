"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { holdsTable } from "@/lib/bookings";
import { reservations } from "@/lib/data";
import { ALL_TIMES, RESTAURANT, TABLES, addDays, dayLabel, isOpenOn, toMinutes } from "@/lib/restaurant";
import type { Reservation, Status } from "@/lib/types";
import { cx } from "@/lib/utils";
import { FloorPlan, PlanKey } from "../floor-plan";
import { Button, ButtonLink } from "../ui/button";
import { withToast } from "../ui/toast";

const SEATS = TABLES.reduce((n, t) => n + t.seats, 0);

export function FloorBoard({ rows, today }: { rows: Reservation[]; today: string }) {
  const [date, setDate] = useState(() => { let d = today; while (!isOpenOn(d)) d = addDays(d, 1); return d; });
  const [time, setTime] = useState("19:30");
  const [chosen, setChosen] = useState("");

  const day = rows.filter((r) => r.date === date && r.status !== "Cancelled").sort((a, b) => a.time.localeCompare(b.time));
  const at = (t: string) => day.filter((r) => holdsTable(r) && toMinutes(r.time) <= toMinutes(t) && toMinutes(t) < toMinutes(r.time) + RESTAURANT.stayMinutes);
  const now = at(time);
  const onTable = (id: string) => now.find((r) => r.tableId === id);
  const table = TABLES.find((t) => t.id === chosen);
  const booking = chosen ? onTable(chosen) : undefined;
  const later = day.filter((r) => r.tableId === chosen && holdsTable(r) && r !== booking);
  const covers = (list: Reservation[]) => list.reduce((n, r) => n + r.guests, 0);
  const set = (r: Reservation, status: Status) => withToast(() => reservations.update(r.id, { status }), `${r.name}: ${status.toLowerCase()}`);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1">
          <Button look="quiet" small aria-label="Previous day" onClick={() => setDate(addDays(date, -1))}><ChevronLeft className="size-5" aria-hidden /></Button>
          <h2 className="min-w-52 text-center text-2xl">{date === today ? "Today" : dayLabel(date)}</h2>
          <Button look="quiet" small aria-label="Next day" onClick={() => setDate(addDays(date, 1))}><ChevronRight className="size-5" aria-hidden /></Button>
        </div>
        <p>{isOpenOn(date) ? <><strong className="font-semibold">{covers(day.filter((r) => r.status !== "No-show"))} guests</strong> across {day.length} {day.length === 1 ? "booking" : "bookings"}</> : "Closed"}</p>
      </div>

      <section aria-label="Seats filled through the day" className="mb-8">
        <div className="flex h-32 items-end gap-1" role="group" aria-label="Choose a time">
          {ALL_TIMES.map((t) => {
            const filled = covers(at(t));
            return (
              <button key={t} type="button" aria-pressed={t === time} aria-label={`${t}: ${filled} of ${SEATS} seats filled`} onClick={() => setTime(t)} className="group flex h-full min-w-0 flex-1 cursor-pointer flex-col justify-end text-center">
                <span className="text-xs tabular-nums text-muted">{filled || ""}</span>
                <span className={cx("mt-1 rounded-t-md", t === time ? "bg-accent" : "bg-lake group-hover:bg-line-strong")} style={{ height: `${Math.max(3, (filled / SEATS) * 100)}%` }} />
                <span className={cx("py-1 text-[0.65rem] tabular-nums sm:text-sm", t === time && "font-bold")}>{t}</span>
              </button>
            );
          })}
        </div>
        <p className="text-sm text-muted">Seats filled at each time, out of {SEATS}. Choose a time to see the room.</p>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div className="mx-auto w-full max-w-lg">
          <FloorPlan stateOf={(t) => { const r = onTable(t.id); return !r ? "free" : r.status === "Seated" ? "seated" : "booked"; }} caption={(t) => onTable(t.id)?.name.split(" ").pop() ?? ""} onPick={(t) => setChosen(t.id)} />
          <PlanKey items={[["free", "Free"], ["booked", "Booked"], ["seated", "Seated"]]} />
        </div>
        <div className="space-y-6">
          <section className="rounded-panel bg-white p-6" aria-live="polite">
            {!table ? <p className="text-muted">Choose a table to see who has it.</p> : (
              <>
                <h3 className="text-2xl">Table {table.id} at {time}</h3>
                <p className="text-muted">{table.zone}, {table.seats} seats</p>
                {booking ? (
                  <div className="mt-4">
                    <p className="text-lg font-semibold">{booking.name}, {booking.guests} {booking.guests === 1 ? "guest" : "guests"}</p>
                    <p>Arriving {booking.time}. {booking.phone}</p>
                    {booking.notes && <p className="mt-2 rounded-xl bg-lemon px-3 py-2">{booking.notes}</p>}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {booking.status === "Confirmed" && <><Button small onClick={() => set(booking, "Seated")}>Seat guests</Button><Button small look="outline" onClick={() => set(booking, "No-show")}>Did not come</Button></>}
                      {booking.status === "Seated" && <Button small onClick={() => set(booking, "Finished")}>Clear table</Button>}
                    </div>
                  </div>
                ) : <div className="mt-4"><p className="mb-3">Free at this time.</p><ButtonLink small look="outline" href={`/book/?date=${date}&guests=${table.seats}&table=${table.id}`}>Book for a guest</ButtonLink></div>}
                {later.length > 0 && <p className="mt-4 text-sm text-muted">Also today: {later.map((r) => `${r.time} ${r.name}`).join(", ")}</p>}
              </>
            )}
          </section>
          <section>
            <h3 className="text-xl">In the book for this day</h3>
            {day.length === 0 && <p className="mt-2 text-muted">No bookings yet.</p>}
            <ul className="mt-2">
              {day.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => { setTime(r.time); setChosen(r.tableId); }} className="flex w-full cursor-pointer items-baseline gap-4 border-t border-line py-2.5 text-left hover:bg-wash">
                    <span className="w-12 font-semibold tabular-nums">{r.time}</span><span className="flex-1">{r.name}, {r.guests}</span><span className="text-muted">{r.tableId}</span><span className="w-20 text-right text-sm text-muted">{r.status}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
