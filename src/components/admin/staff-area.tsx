"use client";

import { menu, reservations } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { isoDate } from "@/lib/restaurant";
import { useToday } from "../home";
import { StaffGate } from "../ui/staff-gate";
import { LoadError, LoadingRows } from "../ui/states";
import { Tabs } from "../ui/tabs";
import { FloorBoard } from "./floor-board";
import { MenuManager } from "./menu-manager";
import { ReservationBook } from "./reservation-book";

export function StaffArea() {
  const today = useToday();
  const dishes = useCollection(menu);
  const bookings = useCollection(reservations);
  const reload = () => { void menu.reload(); void reservations.reload(); };
  return (
    <StaffGate onReady={reload} onReset={() => { menu.resetDemo(); reservations.resetDemo(); }}>
      {dishes.status === "error" || bookings.status === "error" ? (
        <LoadError what="the staff area" detail={dishes.error ?? bookings.error} onRetry={reload} />
      ) : !today || dishes.status === "loading" || bookings.status === "loading" ? (
        <LoadingRows />
      ) : (
        <Tabs
          label="Staff sections"
          tabs={[
            { label: "Floor", content: <FloorBoard rows={bookings.rows} today={today} /> },
            { label: "Reservations", count: bookings.rows.filter((r) => r.status === "Confirmed" && r.date >= isoDate(new Date())).length, content: <ReservationBook rows={bookings.rows} today={today} /> },
            { label: "Menu", content: <MenuManager rows={dishes.rows} /> },
          ]}
        />
      )}
    </StaffGate>
  );
}
