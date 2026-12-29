import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingFlow } from "@/components/booking-flow";
import { LoadingRows } from "@/components/ui/states";

export const metadata: Metadata = { title: "Reserve a table", description: "Choose a day, a time and the table you want." };

export default function Page() {
  return <div className="mx-auto max-w-6xl px-5 pt-6 md:px-8"><Suspense fallback={<LoadingRows />}><BookingFlow /></Suspense></div>;
}
