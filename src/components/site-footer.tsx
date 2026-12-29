import Link from "next/link";
import { RESTAURANT } from "@/lib/restaurant";

export function SiteFooter() {
  const link = "inline-block py-1.5 underline-offset-4 hover:underline";
  return (
    <footer className="mt-24 bg-ink pb-24 text-white md:pb-10">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-14 md:grid-cols-[1.6fr_1fr_1fr] md:px-8">
        <div>
          <p className="font-display text-4xl">{RESTAURANT.name}</p>
          <p className="mt-4 max-w-sm text-white/75">
            A demonstration of TableFlow, a reservation and restaurant management platform. The restaurant is fictional,
            bookings are not real, and the photographs are stock images from Unsplash.
          </p>
        </div>
        <address className="not-italic">
          {RESTAURANT.address.map((a) => <p key={a}>{a}</p>)}
          <p className="mt-3">Lunch 12:00 to 16:00<br />Dinner 18:00 to 23:30<br />Closed on Mondays</p>
        </address>
        <ul>
          <li><Link className={link} href="/menu/">Menu</Link></li>
          <li><Link className={link} href="/book/">Reserve a table</Link></li>
          <li><Link className={link} href="/booking/">Your booking</Link></li>
          <li><Link className={link} href="/admin/">Staff area</Link></li>
          <li><a className={link} href="https://github.com/Hakuri-Kenzo/tableflow">Source code</a></li>
        </ul>
      </div>
    </footer>
  );
}
