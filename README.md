# Akwaaba Trips

Travel website and booking dashboard for Ghana: domestic flight enquiries, hotels, short-stay apartments and airport transfers.

Next.js 15 (App Router), TypeScript, Tailwind CSS v4, PostgreSQL.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # unit, database and permission tests
npm run typecheck && npm run lint
```

With `DATABASE_URL` in `.env.local` the site uses that database, so local bookings and edits are real ones. Remove the file to go back to the built-in database.

No database setup is needed for development. Without `DATABASE_URL` the site uses an embedded PostgreSQL stored in `data/pg`. Tables and starting data are created on first use.

Open `/admin` to create the first administrator. Staff accounts are added under Team.

## Environment

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string. Required in production. |
| `ADMIN_SETUP_KEY` | Secret needed to create the first administrator in production. |
| `NEXT_PUBLIC_SITE_URL` | Public address of the website |
| `NEXT_PUBLIC_CONTACT_PHONE`, `_WHATSAPP`, `_EMAIL`, `_ADDRESS`, `_HOURS` | Optional. Replace the contact details in `src/lib/site.ts` (separate several phone numbers with commas). Empty ones are hidden. |
| `ANTHROPIC_API_KEY` | Lets the AI assistant answer typed questions. Without it the help panel shows written answers only. |
| `ASSISTANT_MODEL` | Optional. Claude model used by the assistant. Default `claude-opus-5-6`. |
| `ASSISTANT_DAILY_LIMIT` | Optional. Most questions answered per day, to cap cost. Default 300. |
| `PGLITE_DIR` | Optional folder for the embedded database (single server only; serve over a trusted connection, because session cookies are then not marked secure) |

`NEXT_PUBLIC_` values are fixed at build time, so rebuild after changing them.

## Deploy on Vercel

1. Add `DATABASE_URL`: the pooled connection string of the Neon project AkwaabaTrips, branch `production` (host contains `-pooler`).
2. Under Settings > Environment Variables add `ADMIN_SETUP_KEY` (a long random secret), `NEXT_PUBLIC_SITE_URL` and, for typed AI answers, `ANTHROPIC_API_KEY`.
3. Redeploy, then open `/admin` and create the first administrator with the setup key.

Building needs no database. Tables and starting data are created on the first visit. Uploads are made smaller in the browser because Vercel refuses requests over 4.5 MB.

## How booking works

Every submission is a **request**. It is validated, stored with a reference such as `AT-261231-7KQ4X`, and appears under Bookings in the dashboard. Staff check availability and set the status. Confirming an apartment blocks its nights; cancelling reopens them. Customers follow progress at `/account` with their reference and email.

The website shows no amounts: every rate is "Rate on request". Prices saved in the dashboard are for staff only and appear there as an estimate on matching bookings.

## AI assistant

The help panel on every public page answers questions with Claude. It looks up stays, flight routes, transfers, destinations and booking status in the database, and cannot create or change anything. Its facts and rules are in `src/lib/server/assistant.ts`; the written answers are in `src/lib/help.ts`.

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

A production server needs `ANTHROPIC_API_KEY`. Each question is billed to that account. Administrators can switch AI answers off and see usage under Settings. Conversations are not stored on the server.

## Cookies

Visitors choose between all and essential cookies. The choice is read with `useConsent()` from `src/lib/consent.ts`. Load any future analytics or marketing script only when it returns `"all"`, and list it on `/legal/cookies`.

## Listings

- Hotels start without prices. Hotels marked "Pending approval" are hidden until an administrator approves them.
- Apartments named "Sample: ..." are examples and are labelled on the website. They load only in development. Remove them under Settings.
- Uploaded photos are resized and stored in the database.

## Structure

| Path | Purpose |
|---|---|
| `src/app/(site)` | Public pages |
| `src/app/admin` | Dashboard (roles: `admin`, `staff`) |
| `src/lib/booking.ts` | Validation shared by browser and server |
| `src/lib/server` | Database, bookings, sign-in, dashboard actions, starting data |
| `db/migrations` | SQL migrations, applied automatically in name order |
| `tests` | Automated tests, run against an in-memory database |

## Not included yet

- Email or WhatsApp notifications to staff and customers
- Online payment
- Live airline or hotel availability
- Final legal text for `/legal/privacy` and `/legal/terms`

## Photographs

Photographs of places and hotels come from Wikimedia Commons under open licences and are credited at `/credits`, which must stay published. General travel photographs are from Unsplash. The home page videos in `public/video` and the airport transfers photograph (`transfer-welcome`) are from Pexels.
# AkwaabaTrips
