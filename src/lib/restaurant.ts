import type { Table } from "./types";

/** Everything specific to this restaurant. Change this file to reuse the site. */
export const RESTAURANT = {
  name: "Marisol",
  phone: "+1 555 0142",
  address: ["Pier 4, Lakeside Walk", "A fictional town"],
  /** 0 is Sunday. */
  closedDays: [1],
  services: [
    { name: "Lunch", from: "12:00", last: "14:00" },
    { name: "Dinner", from: "18:00", last: "21:30" },
  ],
  slotMinutes: 30,
  /** How long a table is kept for each booking. */
  stayMinutes: 120,
  bookAheadDays: 60,
};

export const TABLES: Table[] = [
  { id: "T1", zone: "Terrace", seats: 2, x: 5, y: 11, w: 15, h: 10, round: true, about: "By the rail" },
  { id: "T2", zone: "Terrace", seats: 2, x: 28, y: 11, w: 15, h: 10, round: true, about: "By the rail" },
  { id: "T3", zone: "Terrace", seats: 4, x: 51, y: 11, w: 18, h: 10, about: "By the rail" },
  { id: "T4", zone: "Terrace", seats: 4, x: 77, y: 11, w: 18, h: 10, about: "By the rail, last of the sun" },
  { id: "T5", zone: "Terrace", seats: 4, x: 12, y: 27, w: 18, h: 10, about: "Under the canopy" },
  { id: "T6", zone: "Terrace", seats: 6, x: 47, y: 27, w: 30, h: 10, about: "Under the canopy" },
  { id: "D1", zone: "Dining room", seats: 2, x: 5, y: 48, w: 15, h: 10, round: true, about: "At the window" },
  { id: "D2", zone: "Dining room", seats: 2, x: 5, y: 65, w: 15, h: 10, round: true, about: "At the window" },
  { id: "D3", zone: "Dining room", seats: 4, x: 32, y: 48, w: 18, h: 10, about: "Centre of the room" },
  { id: "D4", zone: "Dining room", seats: 8, x: 29, y: 65, w: 36, h: 10, about: "The long table" },
  { id: "D5", zone: "Dining room", seats: 4, x: 62, y: 48, w: 18, h: 10, about: "Beside the open kitchen" },
  { id: "D6", zone: "Dining room", seats: 4, x: 77, y: 65, w: 18, h: 10, about: "Quiet corner" },
  { id: "B1", zone: "Bar", seats: 2, x: 8, y: 86, w: 18, h: 9, about: "Counter stools" },
  { id: "B2", zone: "Bar", seats: 2, x: 41, y: 86, w: 18, h: 9, about: "Counter stools" },
  { id: "B3", zone: "Bar", seats: 2, x: 74, y: 86, w: 18, h: 9, about: "Counter stools" },
];

export const MAX_GUESTS = Math.max(...TABLES.map((t) => t.seats));

const pad = (n: number) => String(n).padStart(2, "0");
export const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Noon avoids slipping a day when the clocks change. */
export const fromIso = (iso: string) => new Date(`${iso}T12:00:00`);
export const addDays = (iso: string, days: number) => {
  const d = fromIso(iso);
  d.setDate(d.getDate() + days);
  return isoDate(d);
};
export const isOpenOn = (iso: string) => !RESTAURANT.closedDays.includes(fromIso(iso).getDay());
export const dayLabel = (iso: string, long = true) =>
  fromIso(iso).toLocaleDateString("en-GB", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" });

export const SERVICES = RESTAURANT.services.map(({ name, from, last }) => {
  const times: string[] = [];
  for (let m = toMinutes(from); m <= toMinutes(last); m += RESTAURANT.slotMinutes) times.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  return { name, times };
});
export const ALL_TIMES = SERVICES.flatMap((s) => s.times);

export interface Busy {
  tableId: string;
  time: string;
}

/** A table is free when no booking on it overlaps the two hours from this time. */
export const isFree = (tableId: string, time: string, busy: Busy[]) =>
  !busy.some((b) => b.tableId === tableId && Math.abs(toMinutes(b.time) - toMinutes(time)) < RESTAURANT.stayMinutes);

/** Tables that fit the party, without giving a couple the eight-seater. */
export const suits = (table: Table, guests: number) => table.seats >= guests && table.seats <= Math.max(guests + 2, 2);

export const freeTables = (time: string, guests: number, busy: Busy[]) => TABLES.filter((t) => suits(t, guests) && isFree(t.id, time, busy));

/** Hide times that have already gone by today, with half an hour's notice. */
export function isPast(iso: string, time: string, now = new Date()) {
  const today = isoDate(now);
  return iso < today || (iso === today && toMinutes(time) < now.getHours() * 60 + now.getMinutes() + 30);
}
