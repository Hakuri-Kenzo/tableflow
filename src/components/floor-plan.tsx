"use client";

import { TABLES } from "@/lib/restaurant";
import type { Table } from "@/lib/types";
import { cx } from "@/lib/utils";

export type TableState = "free" | "chosen" | "taken" | "unsuitable" | "seated" | "booked";

interface FloorPlanProps {
  stateOf: (table: Table) => TableState;
  onPick?: (table: Table) => void;
  /** Text under the table number, such as a guest's name for staff. */
  caption?: (table: Table) => string;
}

const looks: Record<TableState, string> = {
  free: "bg-white text-ink border-ink hover:bg-lemon",
  chosen: "bg-accent text-white border-accent",
  taken: "bg-transparent text-muted border-line-strong border-dashed",
  unsuitable: "bg-transparent text-muted border-line-strong/60 border-dashed",
  booked: "bg-lemon text-ink border-ink hover:brightness-95",
  seated: "bg-accent text-white border-accent hover:bg-accent-strong",
};

const words: Record<TableState, string> = {
  free: "free", chosen: "chosen", taken: "taken at this time", unsuitable: "wrong size for your party", booked: "booked", seated: "guests seated",
};

/** The room as it is: lake at the top, terrace, dining room, then the bar. */
export function FloorPlan({ stateOf, onPick, caption }: FloorPlanProps) {
  return (
    <div className="relative aspect-[10/13] w-full select-none overflow-hidden rounded-panel bg-wash" role="group" aria-label="Floor plan">
      <svg viewBox="0 0 100 130" className="absolute inset-0 size-full" aria-hidden preserveAspectRatio="none">
        <rect width="100" height="9" fill="var(--color-lake)" />
        <path d="M0 9q2.5-2 5 0t5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0V11H0z" fill="var(--color-wash)" />
        <rect y="55" width="100" height="49" fill="#fff" opacity=".55" />
        <path d="M0 55h40M60 55h40" stroke="var(--color-ink)" strokeWidth=".9" />
        <path d="M0 104h100" stroke="var(--color-ink)" strokeWidth=".35" strokeDasharray="1.5 1.5" />
        <rect x="4" y="124.4" width="92" height="2.6" rx="1.3" fill="var(--color-ink)" />
      </svg>
      <span className="absolute left-[4%] top-[1.6%] text-xs font-medium sm:text-sm">Lake</span>
      <span className="absolute right-[4%] top-[38.6%] text-xs font-medium text-muted sm:text-sm">Terrace</span>
      <span className="absolute right-[4%] top-[43.4%] text-xs font-medium text-muted sm:text-sm">Dining room</span>
      <span className="absolute right-[4%] top-[81%] text-xs font-medium text-muted sm:text-sm">Bar</span>
      {TABLES.map((t) => {
        const state = stateOf(t);
        const note = caption?.(t);
        const off = state === "taken" || state === "unsuitable" || !onPick;
        return (
          <button
            key={t.id}
            type="button"
            disabled={off}
            aria-pressed={state === "chosen"}
            aria-label={`Table ${t.id}, ${t.zone}, ${t.seats} seats, ${t.about.toLowerCase()}, ${words[state]}${note ? `, ${note}` : ""}`}
            onClick={() => onPick?.(t)}
            style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${t.w}%`, height: `${t.h}%` }}
            className={cx("absolute grid place-content-center border-[1.5px] px-0.5 text-center leading-none transition-colors", t.round ? "rounded-full" : "rounded-lg", off ? "cursor-default" : "cursor-pointer", looks[state])}
          >
            <span className="text-sm font-semibold sm:text-base">{t.id}</span>
            <span className="mt-0.5 block max-w-full truncate text-[0.68rem] sm:text-xs">{note || `${t.seats} seats`}</span>
          </button>
        );
      })}
    </div>
  );
}

export function PlanKey({ items }: { items: [TableState, string][] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
      {items.map(([state, label]) => (
        <li key={state} className="flex items-center gap-2"><span aria-hidden className={cx("pointer-events-none size-4 rounded border-[1.5px]", looks[state])} />{label}</li>
      ))}
    </ul>
  );
}
