import { Collection } from "./collection";
import { Persisted } from "./persisted";
import { seedMenu, seedReservations } from "./seed";
import type { MenuItem, Reservation } from "./types";

export const menu = new Collection<MenuItem>({ table: "menu_items", storagePrefix: "tableflow", seed: seedMenu, prerender: true });
export const reservations = new Collection<Reservation>({ table: "reservations", storagePrefix: "tableflow", seed: seedReservations, orderBy: "date" });

/** Bookings made in this browser, so guests can reopen them without the code. */
export const myBookings = new Persisted<{ id: string; email: string }[]>("tableflow:my-bookings", []);
