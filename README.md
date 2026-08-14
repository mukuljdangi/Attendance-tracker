# AKΨ Attendance Tracker

A points/attendance tracker for the chapter, built from the Spring Quarter
point system doc: every event is worth 10 points by default, bonus events add
extra points without penalizing members who skip them, and retreat
eligibility is based on point thresholds that vary by member type (Active /
Senior / Employed). Points reset each semester.

- **Members** sign up, see their point total, retreat-eligibility status, and
  upcoming/past events, and self check-in at events via a code or QR scan.
- **Execs** create events (title, date/time, location, points, bonus flag),
  display a QR code + short code at the event for self check-in, view the
  live roster, manually mark people present, and manage member
  roles/member-types.

## Stack

React + TypeScript + Vite + Tailwind, with Supabase for auth, Postgres, and
row-level security. No separate backend server to run — the frontend talks
to Supabase directly, and access control is enforced by RLS policies /
a `SECURITY DEFINER` check-in function (see `supabase/schema.sql`).

## 1. Create a Supabase project

1. Go to https://supabase.com, create a free project.
2. In the SQL editor, paste the contents of [`supabase/schema.sql`](supabase/schema.sql)
   and run it. This creates the `profiles`, `semesters`, `events`,
   `attendance` tables, RLS policies, and the `check_in()` function, and
   seeds a "Spring Quarter" semester marked current.
3. In **Project Settings → API**, copy the **Project URL** and **anon public**
   key.
4. In **Authentication → Providers**, Email should already be enabled. If you
   don't want members to confirm their email before logging in, turn off
   "Confirm email" under **Authentication → Settings** for faster onboarding
   (fine for a small chapter; re-enable for stricter security).

## 2. Configure the app

```bash
cp .env.example .env
```

Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from step 1.

## 3. Install and run

```bash
npm install
npm run dev
```

Open the printed localhost URL. Sign up an account — it becomes a regular
`member` by default.

## 4. Make yourself an exec

The first exec has to be promoted directly in Supabase (there's no
public "become an exec" button, by design). After signing up:

1. Open **Table editor → profiles** in the Supabase dashboard.
2. Find your row, change `role` from `member` to `exec`, save.
3. Reload the app — you'll now see "New Event" and "Members" in the nav,
   and can promote other execs from the **Members** page going forward.

## How points & eligibility work

- Every event defaults to 10 points; execs can set any point value and mark
  an event as a **bonus** event when creating it.
- Members self check-in with the code/QR an exec displays at the event, or
  an exec can manually mark someone present from the event's roster page.
- Retreat eligibility (`src/lib/eligibility.ts`) mirrors the source doc:
  - **Active**: ≥175 pts eligible (70%), 150–174 at risk, <150 ineligible
  - **Senior**: ≥125 pts eligible (50%), <125 ineligible
  - **Employed**: ≥150 pts eligible (60%), 125–149 at risk, <125 ineligible
- Points are scoped to the **current semester** (`semesters.is_current`).
  To start a new semester and reset points, add a new row in `semesters` and
  flip `is_current` to `true` on it (and `false` on the old one) — past
  events/points stay intact for history, but the dashboard only totals the
  current semester.

## Deploying

Any static host works (Vercel, Netlify, Cloudflare Pages) since this is a
Vite SPA — build with `npm run build` and deploy the `dist/` folder, setting
the same `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` env vars in the host's
dashboard.
