import type { Metadata } from "next";
import { FindBooking } from "@/components/find-booking";

export const metadata: Metadata = { title: "Your booking" };

export default function Page() {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-6 md:px-8">
      <h1 className="text-5xl md:text-7xl">Your booking</h1>
      <FindBooking />
    </div>
  );
}
