"use client";

import { useState } from "react";
import { CalendarX, Pencil } from "lucide-react";
import { TAKEN, holdsTable } from "@/lib/bookings";
import { reservations } from "@/lib/data";
import { useForm } from "@/lib/form";
import { ALL_TIMES, TABLES, dayLabel, isFree, isOpenOn } from "@/lib/restaurant";
import { STATUSES, type Reservation, type Status } from "@/lib/types";
import { Button, ButtonLink } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { Field, FormFailure, inputClass } from "../ui/field";
import { Empty } from "../ui/states";
import { toast, withToast } from "../ui/toast";

export function ReservationBook({ rows, today }: { rows: Reservation[]; today: string }) {
  const [when, setWhen] = useState<"coming" | "past">("coming");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Reservation | null>(null);
  const q = query.trim().toLowerCase();
  const shown = rows
    .filter((r) => (when === "coming" ? r.date >= today : r.date < today) && `${r.name} ${r.id} ${r.email} ${r.phone}`.toLowerCase().includes(q))
    .sort((a, b) => (when === "coming" ? 1 : -1) * `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  const dates = [...new Set(shown.map((r) => r.date))];

  /** Bringing a booking back has to respect whoever has the table now. */
  function setStatus(r: Reservation, status: Status) {
    const next = { ...r, status };
    const clash = holdsTable(next) && !isFree(r.tableId, r.time, rows.filter((x) => x.id !== r.id && x.date === r.date && holdsTable(x)));
    if (clash) return toast(`Table ${r.tableId} is taken at ${r.time}. Edit the booking to move it.`, "bad");
    void withToast(() => reservations.update(r.id, { status }), `${r.name}: ${status.toLowerCase()}`);
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3">
        <select aria-label="Which bookings" className={`${inputClass} w-auto!`} value={when} onChange={(e) => setWhen(e.target.value as "coming" | "past")}><option value="coming">Today and later</option><option value="past">Earlier</option></select>
        <input type="search" aria-label="Find a booking" placeholder="Name, code, email or phone" className={`${inputClass} max-w-xs flex-1`} value={query} onChange={(e) => setQuery(e.target.value)} />
        <ButtonLink href="/book/">New booking</ButtonLink>
      </div>
      {shown.length === 0 && <Empty icon={CalendarX} title="No bookings here" body={q ? "Check the spelling, or look under the other dates." : "New bookings appear as soon as guests make them."} />}
      {dates.map((d) => (
        <section key={d} className="mb-10">
          <h2 className="text-2xl">{d === today ? `Today, ${dayLabel(d)}` : dayLabel(d)}</h2>
          <ul className="mt-3">
            {shown.filter((r) => r.date === d).map((r) => (
              <li key={r.id} className="grid grid-cols-[3.5rem_1fr] items-start gap-x-4 gap-y-2 border-t border-line py-4 md:grid-cols-[3.5rem_1.3fr_1.5fr_10rem_auto]">
                <p className="font-semibold tabular-nums">{r.time}</p>
                <div><p className="font-semibold">{r.name}</p><p className="text-sm text-muted">{r.guests} at {r.tableId}, code {r.id}</p></div>
                <div className="col-start-2 text-sm md:col-start-auto"><p className="[overflow-wrap:anywhere]">{r.email}</p><p>{r.phone}</p>{r.notes && <p className="mt-1 inline-block rounded-lg bg-lemon px-2 py-0.5">{r.notes}</p>}</div>
                <select aria-label={`Status of ${r.name}`} className={`${inputClass} col-start-2 md:col-start-auto`} value={r.status} onChange={(e) => setStatus(r, e.target.value as Status)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                <Button look="quiet" small className="col-start-2 justify-self-start md:col-start-auto" aria-label={`Edit ${r.name}`} onClick={() => setEditing(r)}><Pencil className="size-4" aria-hidden /> Edit</Button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={`Edit ${editing?.name ?? ""}`}>
        {editing && <EditBooking booking={editing} rows={rows} onDone={() => setEditing(null)} />}
      </Dialog>
    </>
  );
}

function EditBooking({ booking: r, rows, onDone }: { booking: Reservation; rows: Reservation[]; onDone: () => void }) {
  const form = useForm({ date: r.date, time: r.time, tableId: r.tableId, guests: String(r.guests), notes: r.notes }, (v) => {
    const table = TABLES.find((t) => t.id === v.tableId)!;
    const guests = Number(v.guests);
    return {
      ...((!v.date || !isOpenOn(v.date)) && { date: "Choose a day we are open." }),
      ...(!(Number.isInteger(guests) && guests >= 1 && guests <= table.seats) && { guests: `Table ${table.id} seats 1 to ${table.seats}.` }),
    };
  });
  const v = form.values;
  return (
    <form noValidate className="space-y-5" onSubmit={form.submit(async (x) => {
      if (holdsTable(r) && !isFree(x.tableId, x.time, rows.filter((o) => o.id !== r.id && o.date === x.date && holdsTable(o)))) throw new Error(TAKEN);
      await reservations.update(r.id, { ...x, guests: Number(x.guests), notes: x.notes.trim() });
      toast("Booking updated");
      onDone();
    })}>
      <div className="grid grid-cols-2 gap-4">
        <Field {...form.field("date")} label="Date"><input {...form.field("date").control} type="date" className={inputClass} value={v.date} onChange={(e) => form.set("date", e.target.value)} /></Field>
        <Field {...form.field("time")} label="Time"><select {...form.field("time").control} className={inputClass} value={v.time} onChange={(e) => form.set("time", e.target.value)}>{ALL_TIMES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field {...form.field("tableId")} label="Table"><select {...form.field("tableId").control} className={inputClass} value={v.tableId} onChange={(e) => form.set("tableId", e.target.value)}>{TABLES.map((t) => <option key={t.id} value={t.id}>{t.id}, {t.seats} seats</option>)}</select></Field>
        <Field {...form.field("guests")} label="Guests"><input {...form.field("guests").control} inputMode="numeric" className={inputClass} value={v.guests} onChange={(e) => form.set("guests", e.target.value)} /></Field>
      </div>
      <Field {...form.field("notes")} label="Note"><textarea {...form.field("notes").control} rows={2} className={inputClass} value={v.notes} onChange={(e) => form.set("notes", e.target.value)} /></Field>
      <FormFailure message={form.failure} />
      <div className="flex justify-end gap-3"><Button look="outline" onClick={onDone}>Cancel</Button><Button type="submit" busy={form.busy}>Save changes</Button></div>
    </form>
  );
}
