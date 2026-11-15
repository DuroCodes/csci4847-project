import {
  BadgeCheck,
  CalendarCheck,
  CreditCard,
  FileText,
  Hourglass,
  Receipt,
  Scale,
  Send,
  Stethoscope,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { cx, money, shortDate } from "../../../lib/format";
import { caseStatus } from "../../../lib/selectors";
import type { BillingCase, TimelineEvent } from "../../../lib/types";

const eventIcons: Record<TimelineEvent["kind"], LucideIcon> = {
  authorization: BadgeCheck,
  service: Stethoscope,
  claim: Send,
  decision: Scale,
  eob: FileText,
  bill: Receipt,
  you: UserRound,
  payment: CreditCard,
};

export function Timeline({ events }: { events: TimelineEvent[] }) {
  const sorted = [...events].sort(
    (a, b) => +new Date(a.date) - +new Date(b.date),
  );
  return (
    <ol className="space-y-0">
      {sorted.map((e, i) => {
        const Icon = eventIcons[e.kind];
        const last = i === sorted.length - 1;
        return (
          <li key={i} className="relative flex gap-3 pb-5 last:pb-0">
            {!last && (
              <span
                className="absolute left-[17px] top-9 bottom-0 w-px bg-line-strong"
                aria-hidden
              />
            )}
            <span
              className={cx(
                "relative inline-flex size-9 shrink-0 items-center justify-center rounded-full border",
                e.kind === "you"
                  ? "border-ink bg-ink text-canvas"
                  : e.kind === "decision"
                    ? "border-warn-line bg-warn-soft text-warn"
                    : "border-line bg-surface text-ink-3",
              )}
              aria-hidden
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 pt-1">
              <p className="text-xs font-medium text-ink-3">
                <time dateTime={e.date}>{shortDate(e.date)}</time>
              </p>
              <p className="font-medium leading-snug text-ink">{e.title}</p>
              <p className="text-sm text-ink-2">{e.detail}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Service → Claim → Bill, with the state of each link spelled out. */
export function CaseFlow({
  c,
  compact,
}: {
  c: BillingCase;
  compact?: boolean;
}) {
  const claimLabel = c.notSubmitted
    ? "Not sent to insurance"
    : !c.claim
      ? "No claim"
      : c.claim.status === "pending"
        ? "Claim processing"
        : c.claim.status === "partially-denied"
          ? "Claim partly denied"
          : c.claim.status === "denied"
            ? "Claim denied"
            : "Claim paid";
  const st = caseStatus(c);
  const billLabel = c.bill
    ? st === "paid"
      ? "Bill paid"
      : c.bill.via === "manual"
        ? "Bill (entered by you)"
        : "Bill received"
    : "No bill yet";
  const steps = [
    { icon: CalendarCheck, label: "Service", state: "done" as const },
    {
      icon: c.claim?.status === "pending" ? Hourglass : Scale,
      label: claimLabel,
      state:
        c.notSubmitted ||
        c.claim?.status === "partially-denied" ||
        c.claim?.status === "denied"
          ? ("issue" as const)
          : c.claim?.status === "pending"
            ? ("waiting" as const)
            : ("done" as const),
    },
    {
      icon: Receipt,
      label: billLabel,
      state: c.bill ? ("done" as const) : ("waiting" as const),
    },
  ];
  return (
    <ol
      className={cx(
        "flex flex-wrap items-center gap-x-1 gap-y-1 text-sm",
        compact ? "text-ink-3" : "text-ink-2",
      )}
      aria-label="How this bill came about"
    >
      {steps.map((s, i) => {
        const Icon = s.icon;
        return (
          <li
            key={i}
            className="inline-flex items-baseline gap-1 [&>svg]:self-center"
          >
            {i > 0 && (
              <span className="mx-0.5 text-line-strong" aria-hidden>
                →
              </span>
            )}
            <Icon
              className={cx(
                "size-3.5",
                s.state === "issue"
                  ? "text-warn"
                  : s.state === "waiting"
                    ? "text-ink-3"
                    : "text-accent",
              )}
              aria-hidden
            />
            <span
              className={cx(
                s.state === "issue" && "font-medium text-warn",
                s.state === "waiting" && "text-ink-3",
              )}
            >
              {s.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Proportional breakdown of a charge. Values are also listed in text alongside. */
export function MoneyBar({
  total,
  segments,
}: {
  total: number;
  segments: { label: string; value: number; className: string }[];
}) {
  return (
    <div>
      <div
        className="flex h-3 overflow-hidden rounded-full bg-sunken"
        aria-hidden
      >
        {segments
          .filter((s) => s.value > 0)
          .map((s) => (
            <span
              key={s.label}
              className={s.className}
              style={{ width: `${(s.value / total) * 100}%` }}
            />
          ))}
      </div>
      <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
        {segments.map((s) => (
          <div
            key={s.label}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <dt className="flex items-center gap-2 text-ink-2">
              <span
                className={cx("size-2.5 shrink-0 rounded-sm", s.className)}
                aria-hidden
              />
              {s.label}
            </dt>
            <dd className="tnum font-medium text-ink">{money(s.value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export const caseAmountLine = (c: BillingCase) => {
  const st = caseStatus(c);
  const b = c.bill;
  switch (st) {
    case "due":
      return {
        primary: money(b!.amountDue),
        secondary: `Due ${shortDate(b!.dueDate)}`,
      };
    case "needs-review":
      return { primary: money(b!.amountDue), secondary: "Review first" };
    case "disputed":
      return { primary: money(b!.amountDue), secondary: "On hold" };
    case "paid":
      return {
        primary: money(b!.paidAmount ?? b!.amountDue),
        secondary: `Paid ${shortDate(b!.paidOn ?? b!.dueDate)}`,
      };
    case "awaiting-insurance":
      return {
        primary: money(c.claim!.billed),
        secondary: "Your share not known yet",
      };
    case "eob-only":
      return {
        primary: `Up to ${money(c.claim!.patientMayOwe ?? 0)}`,
        secondary: "Not a bill",
      };
  }
};
