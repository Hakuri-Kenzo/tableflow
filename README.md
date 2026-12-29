# TableFlow

A restaurant site and reservation system, shown through a fictional lakeside restaurant called Marisol. Guests choose their actual table on a floor plan, and staff run the room from the same plan.

**Live demo:** https://tableflow-livid.vercel.app

This is a portfolio project. The restaurant is fictional, bookings are not real, no emails are sent, and the photos are stock images from [Unsplash](https://unsplash.com/license).

## Features

- Booking by party size, day, time and table, with live availability on a floor plan
- Bookings hold a table for two hours, and overlapping bookings are refused
- Guests reopen or cancel a booking with a code and their email, without an account
- Digital menu with vegetarian, vegan, gluten free and no-nuts filters
- Staff floor board: seats filled through the day, who is at each table, seat and clear
- Reservation book with search, status changes, and moving a booking to another table or time
- Menu management, including taking a dish off for the day
- Built for phones first, with the main actions in reach of a thumb

## Stack

Next.js 16 (App Router, static export), TypeScript, Tailwind CSS 4, Framer Motion, Lucide, Supabase (optional), Playwright.

## Run it locally

Needs Node.js 20.9 or later.

```zsh
git clone https://github.com/Hakuri-Kenzo/tableflow.git
cd tableflow
npm install
npm run dev
```

Open http://localhost:3000. No environment variables are needed: the demo keeps its data in your browser.

On a laptop with 8 GB of memory, run one project's dev server at a time.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run check` | Lint, type check and production build |
| `npm run preview` | Serve the finished build from `out/` |
| `npm test` | Browser tests against the build (first time: `npx playwright install chromium`) |
| `npm run seed:sql` | Rebuild `supabase/seed.sql` from the sample data |

## How it is organised

```
src/app                pages
src/components         interface, with admin/ and shared ui/
src/lib/restaurant.ts  name, hours, tables and booking rules
src/lib/bookings.ts    booking, lookup and cancellation
supabase               schema, booking functions, access rules and seed data
tests                  browser tests
```

To reuse the site for another restaurant, change `src/lib/restaurant.ts`: the name, opening hours, table positions and booking length all live there. With Supabase connected, a Postgres exclusion constraint makes double-booking impossible, even when several people press the button at the same moment.

## Connect Supabase (optional)

Demo mode needs no backend. To share data between visitors and require staff to sign in:

1. Create a free project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/migrations/0001_schema.sql`, then `supabase/seed.sql`.
3. Under Authentication, turn off public sign-ups, then add a user for yourself.
4. Make that user staff by running this with the user's ID:
   ```sql
   insert into public.staff (user_id) values ('PASTE-USER-ID');
   ```
5. Copy `.env.example` to `.env.local` and add the project URL and the **publishable (anon)** key. Never use the secret or `service_role` key in this app.
6. For the live site, add the same two variables in Vercel under Settings, Environment Variables, then redeploy.

Guests never read the reservations table. They can see which tables are taken but not by whom, and need both the code and the email to open a booking. Staff access is limited to people in the `staff` table.

## Deploy

The build is a folder of static files (`out/`), so any static host works.

- **Vercel (used for the live demo):** import the repository. `vercel.json` sets the framework and security headers. Every push to `main` redeploys.
- **Netlify:** build command `npm run build`, publish directory `out`.
- **Cloudflare Pages:** build command `npm run build`, output directory `out`.
- **GitHub Pages:** set `NEXT_PUBLIC_BASE_PATH=/tableflow` when building, then publish `out`.

Vercel's free Hobby plan is for personal, non-commercial use. A site built for a paying client needs a paid Vercel plan or another host. Free Supabase projects pause after a period without activity and can be resumed from the dashboard.

## Limits of the demo

- No confirmation emails are sent. Add a service such as Resend behind a Supabase Edge Function for that.
- Availability loads when a day is chosen. It does not update live while a guest is deciding, but the final booking always checks again.
- The hours and closed day are repeated in the SQL file. Change both together.

## Look after it

- Update packages monthly with `npm outdated` and `npm update`, then run `npm run check && npm test`.
- Keep TypeScript on 6.0 until `eslint-config-next` supports 7.
- The sample bookings are dated around today in demo mode. For Supabase, run `npm run seed:sql` just before seeding so the dates are current.
