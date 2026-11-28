# Tessera — unified patient portal (prototype)

A mobile-first prototype that brings records, medications, appointments, and bills from several patient portals into one place. Every person, organization, record, and amount is fictional, and no real integrations exist: connections, sign-ins, payments, and messages are simulated in the browser.

## Run it

> [!NOTE]
> You need [bun](http://bun.sh/) installed to run this.

```sh
bun install
bun dev        # http://localhost:4321
```

Other commands: `bun run build` (static build to `dist/`), `bun preview`, `bunx astro check` (type check).

Demo changes are saved in `localStorage`. To start over, use **Settings → Privacy & data → Reset demo data**.

## Demo scenario

The patient is Alex Morgan (42). The demo clock is fixed at Friday, Oct 23, 2026, so dates read consistently.

- **Medications** — Metoprolol has conflicting instructions: Lakeside's action plan says 50 mg, while Northstar's list and the bottle label say 25 mg. The app shows every source side by side and never picks a dose. The patient can mark that they contacted their care team, then record what a clinician confirmed.
- **Billing** — The Sep 18 echocardiogram claim was partly denied for missing prior authorization, but a referral in the records shows an approval. Open it to see the plain-language reason, the bill vs. the explanation of benefits (EOB), and to flag the charge for review. Other cases show a bill that's due, a duplicate-charge dispute, a pending claim, and an EOB with no bill yet.
- **Connections** — Horizon Health Insurance needs renewed access. Add a new connection to try the full flow. Harbor Drug & Wellness rejects the first sign-in, and Summit Regional Health is "unavailable," so you can see the error states.

## Structure

- `src/pages/` — one Astro page per screen, each rendering the React app shell
- `src/components/screens/` — screen components (home, medications, records, appointments, billing, connections, notifications, settings)
- `src/components/ui/` — shared primitives (buttons, dialogs, fields, status badges, toasts)
- `src/data/` — fictional seed data
- `src/lib/` — store (`useSyncExternalStore` + `localStorage`), selectors, date and money formatting
