import type { Metadata } from "next";
import { StaffArea } from "@/components/admin/staff-area";

export const metadata: Metadata = { title: "Staff area", robots: { index: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 md:px-8">
      <h1 className="mb-7 text-5xl">Staff area</h1>
      <StaffArea />
    </div>
  );
}
