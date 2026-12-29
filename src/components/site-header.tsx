"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, CalendarDays, ClipboardList } from "lucide-react";
import { RESTAURANT } from "@/lib/restaurant";
import { cx } from "@/lib/utils";

const links = [
  { href: "/menu/", label: "Menu", icon: BookOpenText },
  { href: "/book/", label: "Reserve", icon: CalendarDays },
  { href: "/booking/", label: "Your booking", icon: ClipboardList },
];

export function SiteHeader() {
  const pathname = usePathname();
  const home = pathname === "/";
  const current = (href: string) => (pathname.startsWith(href) ? ("page" as const) : undefined);
  return (
    <>
      <header className={cx("z-20 w-full", home ? "absolute inset-x-0 top-0 text-white" : "relative")}>
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5 md:h-22 md:px-8">
          <Link href="/" className="font-display text-3xl">{RESTAURANT.name}</Link>
          <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
            {links.map((l) =>
              l.href === "/book/" ? (
                <Link key={l.href} href={l.href} aria-current={current(l.href)} className="order-last inline-flex min-h-11 items-center rounded-full bg-lemon px-6 font-semibold text-ink transition-colors hover:bg-white">{l.label}</Link>
              ) : (
                <Link key={l.href} href={l.href} aria-current={current(l.href)} className="py-3 font-medium underline-offset-8 hover:underline aria-[current=page]:underline">{l.label}</Link>
              ),
            )}
          </nav>
          <Link href="/admin/" className={cx("py-3 text-sm underline underline-offset-4 md:hidden", home ? "text-white" : "text-muted")}>Staff</Link>
        </div>
      </header>
      {/* On phones the main actions stay within thumb reach. */}
      <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid grid-cols-3">
          {links.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} aria-current={current(href)} className="flex min-h-15 flex-col items-center justify-center gap-1 text-xs font-medium text-muted aria-[current=page]:text-accent">
                <Icon className="size-5" aria-hidden />{label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
