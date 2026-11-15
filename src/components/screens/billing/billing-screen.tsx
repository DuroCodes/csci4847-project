import { FilePlus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { orgById } from "../../../data/organizations";
import { insurancePlan } from "../../../data/patient";
import { money, plural, shortDate } from "../../../lib/format";
import {
  billingSummary,
  caseStatus,
  isConnected,
  providerName,
  type CaseStatus,
} from "../../../lib/selectors";
import { useAppState } from "../../../lib/store";
import { useQueryParam } from "../../../lib/use-query-param";
import type { BillingCase } from "../../../lib/types";
import { Button, ButtonLink } from "../../ui/button";
import { List, ListRow, Section } from "../../ui/card";
import { Disclosure, HeroNumber, Page, PageHeader } from "../../ui/misc";
import { AddBillDialog } from "./billing-dialogs";
import { caseStatusMeta } from "./billing-status";
import { CaseDetail } from "./case-detail";
import { caseAmountLine } from "./billing-parts";

const groups: { id: string; title: string; statuses: CaseStatus[] }[] = [
  {
    id: "review",
    title: "Needs review",
    statuses: ["needs-review", "disputed"],
  },
  { id: "due", title: "To pay", statuses: ["due"] },
  {
    id: "claims",
    title: "With insurance",
    statuses: ["awaiting-insurance", "eob-only"],
  },
  { id: "paid", title: "Paid", statuses: ["paid"] },
];

export function BillingScreen() {
  const s = useAppState();
  const [selected, setSelected] = useQueryParam("id");
  const [addOpen, setAddOpen] = useState(false);
  const b = billingSummary(s);

  const c = selected ? b.cases.find((x) => x.id === selected) : undefined;
  if (c) return <CaseDetail c={c} onBack={() => setSelected(null)} />;

  const onHold = [
    b.review.length && `${money(b.reviewTotal)} under review`,
    b.disputed.length && `${money(b.disputedTotal)} disputed`,
  ].filter(Boolean);

  return (
    <Page>
      <PageHeader
        title="Billing"
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={<FilePlus className="size-4" aria-hidden />}
            onClick={() => setAddOpen(true)}
          >
            Add a bill
          </Button>
        }
      />

      <section aria-label="Amount due" className="mb-12">
        <HeroNumber label="Amount due" value={money(b.dueTotal)}>
          <p>
            {b.due.length
              ? `${plural(b.due.length, "bill")} · next due ${shortDate(b.due[0].bill!.dueDate)}`
              : "Nothing due right now"}
          </p>
          {onHold.length > 0 && (
            <p className="text-ink-3">Not counted yet: {onHold.join(", ")}</p>
          )}
        </HeroNumber>
      </section>

      <div className="space-y-12">
        {groups.map((g) => {
          const list = b.cases.filter((x) =>
            g.statuses.includes(caseStatus(x)),
          );
          if (!list.length) return null;
          return (
            <Section key={g.id} id={`bills-${g.id}`} title={g.title}>
              <List>
                {list.map((x) => (
                  <CaseRow key={x.id} c={x} onOpen={() => setSelected(x.id)} />
                ))}
              </List>
            </Section>
          );
        })}

        <div className="divide-y divide-line border-y border-line">
          <Disclosure title="Your insurance">
            <PlanSummary />
          </Disclosure>
          <Disclosure title="Bill, claim, or EOB?">
            <dl className="space-y-2 text-sm">
              <Term t="Bill">From a provider. Asks you to pay.</Term>
              <Term t="Claim">The provider asking your insurer to pay.</Term>
              <Term t="Explanation of benefits (EOB)">
                From your insurer. Shows what they paid. Not a bill.
              </Term>
            </dl>
          </Disclosure>
          <Disclosure title="Where bills come from">
            <BillingOrgs />
          </Disclosure>
        </div>
      </div>

      <AddBillDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </Page>
  );
}

function CaseRow({ c, onOpen }: { c: BillingCase; onOpen: () => void }) {
  const st = caseStatus(c);
  const meta = caseStatusMeta[st];
  const amount = caseAmountLine(c);
  const quiet = st === "due" || st === "paid";
  const withInsurer = st === "awaiting-insurance" || st === "eob-only";
  return (
    <ListRow
      href={`/billing?id=${c.id}`}
      onOpen={onOpen}
      title={c.title}
      sub={`${orgById(c.providerOrgId)?.shortName ?? providerName(c)} · ${shortDate(c.serviceDate)}`}
      value={amount.primary}
      note={quiet || withInsurer ? amount.secondary : meta.label}
      tone={quiet ? "neutral" : meta.tone}
      icon={quiet ? undefined : meta.icon}
    />
  );
}

function Term({ t, children }: { t: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-medium text-ink">{t}</dt>
      <dd className="text-ink-2">{children}</dd>
    </div>
  );
}

function PlanSummary() {
  const p = insurancePlan;
  const row = (label: string, met: number, total: number) => (
    <div>
      <p className="flex justify-between gap-2 text-sm">
        <span className="text-ink-2">{label}</span>
        <span className="tnum font-medium">
          {money(met, { cents: false })} of {money(total, { cents: false })}
        </span>
      </p>
      <div
        className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sunken"
        aria-hidden
      >
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${(met / total) * 100}%` }}
        />
      </div>
    </div>
  );
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-3">
        {p.planName} · Member ID {p.memberId}
      </p>
      {row("Deductible met", p.deductibleMet, p.deductible)}
      {row("Out-of-pocket max", p.outOfPocketMet, p.outOfPocketMax)}
    </div>
  );
}

function BillingOrgs() {
  const s = useAppState();
  const ids = ["northstar", "lakeside", "horizon", "clearview", "metro-path"];
  return (
    <>
      <ul className="space-y-2 text-sm">
        {ids.map((orgId) => {
          const org = orgById(orgId)!;
          const conn = s.connections.find(
            (c) => c.orgId === orgId && c.status !== "disconnected",
          );
          const connected = isConnected(s, orgId);
          return (
            <li key={orgId} className="flex justify-between gap-3">
              <span className="text-ink">{org.shortName}</span>
              <span
                className={
                  conn?.status === "needs-reauth"
                    ? "font-medium text-warn"
                    : "text-ink-3"
                }
              >
                {!connected
                  ? "Not connected"
                  : conn?.status === "needs-reauth"
                    ? "Sign-in expired"
                    : "Connected"}
              </span>
            </li>
          );
        })}
      </ul>
      <ButtonLink
        href="/connections?add=lab-imaging"
        variant="secondary"
        size="sm"
        className="mt-3"
      >
        Connect a billing source
      </ButtonLink>
    </>
  );
}
