import { TABLES, dayLabel } from "@/lib/restaurant";
import type { Reservation } from "@/lib/types";

export function Ticket({ booking: b }: { booking: Reservation }) {
  const table = TABLES.find((t) => t.id === b.tableId);
  return (
    <div className="overflow-hidden rounded-panel bg-white">
      <div className="flex items-end justify-between gap-4 bg-ink p-6 text-white">
        <div><p>Code</p><p className="font-mono text-3xl font-semibold tracking-[0.12em]">{b.id}</p></div>
        <p className="rounded-full bg-lemon px-3 py-1 font-semibold text-ink">{b.status}</p>
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 p-6">
        {[["When", `${dayLabel(b.date)} at ${b.time}`], ["Table", `${b.tableId}, ${table?.zone.toLowerCase() ?? ""}`], ["Guests", b.guests], ["Name", b.name], ...(b.notes ? [["Note", b.notes]] : [])].map(([k, v]) => (
          <div key={k}><dt className="text-muted">{k}</dt><dd className="mt-0.5 text-lg font-medium [overflow-wrap:anywhere]">{v}</dd></div>
        ))}
      </dl>
    </div>
  );
}
