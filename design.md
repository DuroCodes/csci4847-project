# Tessera design system

Simple and calm, in the spirit of shadcn/ui, Apple, and Robinhood: neutral surfaces, one big number, short lists, and details only when you tap in.

- **Palette:** neutral zinc grays with near-black ink. One emerald accent is used for links, the unread dot, and progress. Primary buttons are ink, not accent. Every color token is `light-dark()` and follows the device unless Settings overrides it.
- **Type:** the system font stack (SF Pro on Apple devices). No web fonts.
- **Page grammar:** each screen is a `PageHeader` (or `BackLink` + header), at most one `HeroNumber`, then `Section`s of `ListRow`s. Secondary detail goes in `Disclosure` rows. Detail pages are a single column with their actions directly under the header.

## Rules

1. **One idea per row.** A row has a name on the left (plus at most one short gray line) and a value or status on the right. Use `ListRow` from `ui/card.tsx`. Use its `leading` slot for a logo or icon.
2. **One headline number per screen**, at most, using `HeroNumber`. Examples: amount due on Home and Billing, the charge on a claim, the dose on a medication.
3. **Explanations are opt-in.** Definitions, breakdowns, documents, timelines, and contacts go in `Disclosure` rows, collapsed by default.
4. **Status is quiet unless it's a problem.** Normal states are plain gray text. Anything that needs action gets color and an icon, via `StatusText` in rows and headers or `StatusBadge` inside dense documents and tables. Color is never the only signal.
5. **Short labels.** Prefer "Due Nov 15" to "Bill due on November 15, 2026". Prefer "Not a bill" to "Per insurer · no bill".
6. **Boxes are rare.** Sections are open lists separated by hairlines. `Card` is only for self-contained objects (the calendar, an EOB, a bill). `Callout` is only for something the user should notice.

## Tokens

The source of truth is `@theme` in `src/styles/global.css`.

| Role                     | Token                                                                                     |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| Page / raised / recessed | `canvas`, `surface`, `sunken`                                                             |
| Rules                    | `line`, `line-strong`                                                                     |
| Text                     | `ink`, `ink-2`, `ink-3` (all AA)                                                          |
| Accent                   | `accent`, `accent-strong`, `accent-soft`, `accent-line`                                   |
| Status                   | `warn`, `danger`, `success`, `info` (+ `-soft`, `-line`)                                  |
| Elevation                | `shadow-card` (1px hint on inputs, buttons, cards), `shadow-pop` (menus, dialogs, toasts) |

## Type and shape

Only Tailwind's standard sizes are used.

| Use               | Class                                   |
| ----------------- | --------------------------------------- |
| Headline number   | `text-5xl font-semibold tracking-tight` |
| Page title        | `text-3xl font-semibold tracking-tight` |
| Section title     | `text-lg font-semibold`                 |
| Row title, labels | `text-base` / `text-sm`, `font-medium`  |
| Secondary         | `text-sm`, `ink-3`                      |
| Fine print        | `text-xs`, `ink-3`                      |

Radii: controls `rounded-lg`, cards and callouts `rounded-xl`, dialogs `rounded-2xl`, badges `rounded-md`.

Buttons: `primary` (ink), `secondary` (outlined), `ghost`, `danger` (outlined red), and `link`. All are at least 44px tall.

## Layout

- Mobile first: one column, 16px gutters, a translucent bottom tab bar, and 44px minimum targets.
- Desktop: a plain sidebar, with content in `Page` (about 42rem wide). Home and Appointments use `Page wide` to add a narrow right column for Medications and the calendar.

## Safety copy that the design must not change

- The medication warning reads exactly “Your medication instructions don't match.” with a “Review discrepancy” action.
- The app never picks a dose or recommends changing or stopping a medication.
- A claim amount is never presented as owed unless a bill establishes it.
