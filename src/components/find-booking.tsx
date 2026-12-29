"use client";

import { useState } from "react";
import { cancelBooking, findBooking } from "@/lib/bookings";
import { myBookings } from "@/lib/data";
import { isEmail, useForm } from "@/lib/form";
import { usePersisted } from "@/lib/persisted";
import { isPast } from "@/lib/restaurant";
import type { Reservation } from "@/lib/types";
import { Ticket } from "./ticket";
import { Button, ButtonLink } from "./ui/button";
import { Confirm } from "./ui/dialog";
import { Field, FormFailure, inputClass } from "./ui/field";
import { toast, withToast } from "./ui/toast";

export function FindBooking() {
  const mine = usePersisted(myBookings);
  const [found, setFound] = useState<Reservation | null>(null);
  const [asking, setAsking] = useState(false);
  const form = useForm({ code: "", email: "" }, (v) => ({
    ...(v.code.trim().length < 6 && { code: "Enter the six-character code from your booking." }),
    ...(!isEmail(v.email) && { email: "Enter the email address you booked with." }),
  }));

  async function look(code: string, email: string) {
    const booking = await findBooking(code, email);
    if (!booking) throw new Error("No booking matches that code and email. Check both and try again.");
    setFound(booking);
  }

  if (found)
    return (
      <div className="mt-8">
        <Ticket booking={found} />
        <div className="mt-6 flex flex-wrap gap-3">
          {found.status === "Confirmed" && !isPast(found.date, found.time) && <Button look="danger" onClick={() => setAsking(true)}>Cancel this booking</Button>}
          {found.status === "Cancelled" && <ButtonLink href="/book/">Book another table</ButtonLink>}
          <Button look="outline" onClick={() => setFound(null)}>Look up another</Button>
        </div>
        <Confirm open={asking} title="Cancel this booking?" body="The table goes back to other guests straight away." action="Cancel booking" onClose={() => setAsking(false)}
          onConfirm={() => void withToast(async () => { await cancelBooking(found); setFound({ ...found, status: "Cancelled" }); }, "Booking cancelled")} />
      </div>
    );

  return (
    <>
      {mine.length > 0 && (
        <section className="mt-8">
          <h2 className="text-2xl">Booked in this browser</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {mine.map((b) => <li key={b.id}><Button look="outline" className="bg-white font-mono" onClick={() => look(b.id, b.email).catch((e: Error) => toast(e.message, "bad"))}>{b.id}</Button></li>)}
          </ul>
        </section>
      )}
      <form noValidate className="mt-8 space-y-5 rounded-panel bg-white p-6 md:p-8" onSubmit={form.submit((v) => look(v.code, v.email))}>
        <h2 className="text-2xl">Find a booking</h2>
        <Field {...form.field("code")} label="Booking code">
          <input {...form.field("code").control} autoComplete="off" autoCapitalize="characters" className={`${inputClass} font-mono uppercase tracking-widest`} value={form.values.code} onChange={(e) => form.set("code", e.target.value)} />
        </Field>
        <Field {...form.field("email")} label="Email">
          <input {...form.field("email").control} type="email" autoComplete="email" className={inputClass} value={form.values.email} onChange={(e) => form.set("email", e.target.value)} />
        </Field>
        <FormFailure message={form.failure} />
        <Button type="submit" busy={form.busy}>Find booking</Button>
      </form>
    </>
  );
}
