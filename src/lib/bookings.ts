import { rowFromDb } from "./collection";
import { myBookings, reservations } from "./data";
import { isFree, type Busy } from "./restaurant";
import { getSupabase, hasBackend } from "./supabase";
import type { Reservation } from "./types";

const HOLDS_TABLE = ["Confirmed", "Seated"];
export const holdsTable = (r: Reservation) => HOLDS_TABLE.includes(r.status);

async function call<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const db = await getSupabase();
  const { data, error } = await db.rpc(name, args);
  if (error) throw new Error(error.message);
  return data as T;
}

function local(): Reservation[] {
  reservations.start();
  return reservations.getSnapshot().rows;
}

/** Which tables are taken and when. Never includes who booked them. */
export async function getBusy(date: string): Promise<Busy[]> {
  if (hasBackend) return (await call<object[]>("taken_tables", { p_date: date })).map((r) => rowFromDb<Busy>(r));
  return local().filter((r) => r.date === date && holdsTable(r)).map(({ tableId, time }) => ({ tableId, time }));
}

// No 0, O, 1 or I, so codes survive being read out over the phone.
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => LETTERS[n % LETTERS.length]).join("");

export type Request = Pick<Reservation, "tableId" | "date" | "time" | "guests" | "name" | "email" | "phone" | "notes">;

export async function book(request: Request): Promise<Reservation> {
  let made: Reservation;
  if (hasBackend) {
    made = rowFromDb<Reservation>(
      await call<object>("book_table", {
        p_table: request.tableId, p_date: request.date, p_time: request.time, p_guests: request.guests,
        p_name: request.name, p_email: request.email, p_phone: request.phone, p_notes: request.notes,
      }),
    );
  } else {
    // Check again at the last moment: another tab may have taken the table.
    if (!isFree(request.tableId, request.time, await getBusy(request.date))) throw new Error(TAKEN);
    made = { ...request, id: newCode(), status: "Confirmed", createdAt: new Date().toISOString() };
    await reservations.insert(made);
  }
  myBookings.set((mine) => [{ id: made.id, email: made.email }, ...mine]);
  return made;
}

export const TAKEN = "That table has just been taken. Choose another table or time.";

export async function findBooking(code: string, email: string): Promise<Reservation | null> {
  const id = code.trim().toUpperCase();
  const mail = email.trim().toLowerCase();
  if (hasBackend) {
    const rows = await call<object[]>("find_booking", { p_code: id, p_email: mail });
    return rows[0] ? rowFromDb<Reservation>(rows[0]) : null;
  }
  return local().find((r) => r.id === id && r.email.toLowerCase() === mail) ?? null;
}

export async function cancelBooking(r: Reservation): Promise<void> {
  if (hasBackend) await call("cancel_booking", { p_code: r.id, p_email: r.email });
  else await reservations.update(r.id, { status: "Cancelled" });
}
