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

No database setup is needed for development. Without `DATABASE_URL` the site uses an embedded PostgreSQL stored in `data/pg`. Tables and starting data are created on first use.

Open `/admin` to create the first administrator. Staff accounts are added under Team.

## Environment

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string. Required in production. |
| `ADMIN_SETUP_KEY` | Secret needed to create the first administrator in production. |
| `NEXT_PUBLIC_SITE_URL` | Public address of the website |
| `NEXT_PUBLIC_CONTACT_PHONE`, `_WHATSAPP`, `_EMAIL`, `_ADDRESS`, `_HOURS` | Contact details. Empty ones are hidden. |
| `PGLITE_DIR` | Optional folder for the embedded database (single server only; serve over a trusted connection, because session cookies are then not marked secure) |

`NEXT_PUBLIC_` values are fixed at build time, so rebuild after changing them.

## How booking works

Every submission is a **request**. It is validated, stored with a reference such as `AT-261231-7KQ4X`, and appears under Bookings in the dashboard. Staff check availability and set the status. Confirming an apartment blocks its nights; cancelling reopens them. Customers follow progress at `/account` with their reference and email.

The website never invents prices or schedules. Without a configured price, the request becomes a quotation.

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

Photographs of places and hotels come from Wikimedia Commons under open licences and are credited at `/credits`, which must stay published. General travel photographs are from Unsplash.
# AkwaabaTrips
