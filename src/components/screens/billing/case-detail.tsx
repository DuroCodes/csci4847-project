import {
  CircleCheck,
  Copy,
  FilePlus,
  FileText,
  Flag,
  Link2,
  Phone,
  Receipt,
  Undo2,
} from "lucide-react";
import { useState } from "react";
import { billingCases } from "../../../data/billing";
import { orgById } from "../../../data/organizations";
import { cx, fullDate, money, shortDate } from "../../../lib/format";
import { caseStatus, isConnected, providerName } from "../../../lib/selectors";
import { actions, useAppState } from "../../../lib/store";
import type { BillingCase, BillStatus } from "../../../lib/types";
import { Button, ButtonLink } from "../../ui/button";
import { Card } from "../../ui/card";
import { Checkbox } from "../../ui/fields";
import {
  BackLink,
  DataList,
  Disclosure,
  HeroNumber,
  OrgMark,
  Page,
} from "../../ui/misc";
import { Callout, StatusBadge, StatusText } from "../../ui/status";
import { useToast } from "../../ui/toast";
import { AddBillDialog, FlagDialog, PayDialog } from "./billing-dialogs";
import { caseStatusMeta } from "./billing-status";
import { caseAmountLine, CaseFlow, MoneyBar, Timeline } from "./billing-parts";

export function CaseDetail({
  c,
  onBack,
}: {
  c: BillingCase;
  onBack: () => void;
}) {
  const s = useAppState();
  const toast = useToast();
  const st = caseStatus(c);
  const meta = caseStatusMeta[st];
  const [payOpen, setPayOpen] = useState(false);
  const [flagOpen, setFlagOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [doc, setDoc] = useState<"eob" | "bill">(c.claim ? "eob" : "bill");
  const name = providerName(c);
  const claim = c.claim;
  const bill = c.bill;
  const denied =
    claim?.lines
      .filter((l) => l.status === "denied")
      .reduce((t, l) => t + l.billed, 0) ?? 0;

  const withdraw = () => {
    const seed = billingCases.find((x) => x.id === c.id)?.bill?.status;
    const back: BillStatus = seed && seed !== "disputed" ? seed : "due";
    actions.updateCase(c.id, (o) => ({
      ...o,
      status: back,
      dispute: undefined,
      events: [
        ...(o.events ?? []),
        {
          date: "2026-10-23",
          kind: "you",
          title: "You withdrew the dispute",
          detail: "The bill counts as owed again.",
        },
      ],
    }));
    toast({ message: "Dispute withdrawn." });
  };

  const amount = caseAmountLine(c);

  return (
    <Page>
      <BackLink onClick={onBack}>Billing</BackLink>

      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          {c.title}
        </h1>
        <p className="mt-1 text-sm text-ink-3">
          {name} · {shortDate(c.serviceDate)}
        </p>
        <div className="mt-6">
          <HeroNumber value={amount.primary}>
            <p>
              <StatusText
                tone={
                  st === "needs-review" || st === "disputed"
                    ? meta.tone
                    : "neutral"
                }
                icon={meta.icon}
              >
                {meta.label}
              </StatusText>
              {(st === "due" || st === "needs-review") && bill && (
                <span className="text-ink-3">
                  {" "}
                  · due {shortDate(bill.dueDate)}
                </span>
              )}
            </p>
          </HeroNumber>
        </div>
        {st === "due" && bill && (
          <Button
            variant="primary"
            block
            className="mt-6 sm:w-auto"
            onClick={() => setPayOpen(true)}
          >
            Pay {money(bill.amountDue)}
          </Button>
        )}
        {st === "needs-review" && (
          <Button
            variant="primary"
            block
            className="mt-6 sm:w-auto"
            icon={<Flag className="size-4" aria-hidden />}
            onClick={() => setFlagOpen(true)}
          >
            Flag for review
          </Button>
        )}
      </header>

      <div className="space-y-8">
        <div className="space-y-6">
          {st === "due" && claim && (
            <p className="flex items-center gap-2 text-sm text-ink-2">
              <CircleCheck
                className="size-4 shrink-0 text-success"
                aria-hidden
              />
              Matches what Horizon says you owe.
            </p>
          )}
          {st === "awaiting-insurance" && (
            <Callout
              tone="neutral"
              icon={meta.icon}
              title="Nothing is owed yet"
            >
              Horizon is still reviewing this claim
              {claim?.expectedBy &&
                `, with a decision expected by ${fullDate(claim.expectedBy)}`}
              . {claim?.estimate} You’ll get a bill only after that.
            </Callout>
          )}
          {st === "eob-only" && (
            <Callout
              tone="neutral"
              icon={meta.icon}
              title="This is not a bill"
              actions={
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<FilePlus className="size-4" aria-hidden />}
                  onClick={() => setAddOpen(true)}
                >
                  I got a bill for this
                </Button>
              }
            >
              Horizon says you may owe up to {money(claim?.patientMayOwe ?? 0)}.
              Wait for a bill from {name} before paying.
            </Callout>
          )}
          {st === "disputed" && c.dispute && (
            <Callout
              tone="info"
              icon={Flag}
              title="Disputed"
              actions={
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Undo2 className="size-4" aria-hidden />}
                  onClick={withdraw}
                >
                  Withdraw dispute
                </Button>
              }
            >
              <p>
                {c.dispute.reason}. Opened {fullDate(c.dispute.openedOn)}
                {c.dispute.reference && ` · reference ${c.dispute.reference}`}
                {c.dispute.expectedBy &&
                  ` · response expected by ${fullDate(c.dispute.expectedBy)}`}
                .
              </p>
              {c.dispute.note && (
                <p className="mt-1 text-ink-3">Your note: {c.dispute.note}</p>
              )}
            </Callout>
          )}
          {st === "needs-review" && !claim?.denial && (
            <Callout tone="warn" title="Review before paying">
              {bill?.note}
            </Callout>
          )}

          {claim?.denial && <DenialReview c={c} />}
        </div>

        <div className="divide-y divide-line border-y border-line">
          {claim && claim.status !== "pending" && (
            <Disclosure title="Where the money went" meta={money(claim.billed)}>
              <p className="text-sm text-ink-3">
                From Horizon’s explanation of benefits, issued{" "}
                {claim.eob && fullDate(claim.eob.issued)}.
              </p>
              <div className="mt-4">
                <MoneyBar
                  total={claim.billed}
                  segments={[
                    {
                      label: "Horizon paid",
                      value: claim.insurancePaid ?? 0,
                      className: "bg-accent",
                    },
                    {
                      label: "In-network discount",
                      value: claim.adjustments ?? 0,
                      className: "bg-line-strong",
                    },
                    ...(denied
                      ? [
                          {
                            label: "Denied by Horizon",
                            value: denied,
                            className: "bg-warn",
                          },
                        ]
                      : []),
                    {
                      label: denied ? "Your coinsurance" : "Your share",
                      value: (claim.patientMayOwe ?? 0) - denied,
                      className: "bg-ink",
                    },
                  ]}
                />
              </div>
              {denied > 0 && (
                <p className="mt-3 text-sm text-ink-2">
                  The denied amount was added to your share, so {name} is
                  billing {money(claim.patientMayOwe ?? 0)}.
                </p>
              )}
            </Disclosure>
          )}

          <Disclosure title="Documents" meta={claim ? "EOB and bill" : "Bill"}>
            <div
              role="tablist"
              aria-label="Documents"
              className="inline-flex rounded-lg bg-sunken p-1"
            >
              {(
                [
                  ["eob", "Insurance explanation", !!claim],
                  ["bill", "Bill", true],
                ] as const
              ).map(([key, label, enabled]) =>
                enabled ? (
                  <button
                    key={key}
                    role="tab"
                    id={`tab-${key}`}
                    aria-selected={doc === key}
                    aria-controls={`panel-${key}`}
                    onClick={() => setDoc(key)}
                    onKeyDown={(e) => {
                      if (
                        (e.key === "ArrowRight" || e.key === "ArrowLeft") &&
                        claim
                      ) {
                        const next = doc === "eob" ? "bill" : "eob";
                        setDoc(next);
                        document.getElementById(`tab-${next}`)?.focus();
                      }
                    }}
                    tabIndex={doc === key ? 0 : -1}
                    className={cx(
                      "min-h-11 rounded-md px-3.5 text-sm font-medium transition-colors",
                      doc === key
                        ? "bg-surface text-ink shadow-card"
                        : "text-ink-3 hover:text-ink",
                    )}
                  >
                    {label}
                  </button>
                ) : null,
              )}
            </div>

            <div
              id={`panel-${doc}`}
              role="tabpanel"
              aria-labelledby={`tab-${doc}`}
              className="mt-3"
            >
              {doc === "eob" && claim ? (
                <Card className="overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <OrgMark orgId={claim.payerOrgId} size="sm" />
                      <div>
                        <p className="font-medium text-ink">
                          Explanation of benefits
                        </p>
                        <p className="text-sm text-ink-3">
                          From Horizon Health Insurance
                          {claim.eob && ` · ${claim.eob.id}`}
                        </p>
                      </div>
                    </div>
                    <StatusBadge tone="neutral" icon={FileText}>
                      This is not a bill
                    </StatusBadge>
                  </div>
                  <div className="px-4 py-3">
                    <DataList
                      items={[
                        {
                          label: "Claim number",
                          value: <span className="tnum">{claim.number}</span>,
                        },
                        {
                          label: "Submitted by provider",
                          value: fullDate(claim.submitted),
                        },
                        {
                          label: "Decision",
                          value: claim.processed
                            ? fullDate(claim.processed)
                            : `Pending · expected by ${fullDate(claim.expectedBy!)}`,
                        },
                      ]}
                    />
                  </div>
                  <div className="overflow-x-auto border-t border-line">
                    <table className="w-full min-w-[34rem] text-left text-sm">
                      <caption className="sr-only">Claim lines</caption>
                      <thead className="bg-sunken text-xs text-ink-3">
                        <tr>
                          <th scope="col" className="px-4 py-2 font-medium">
                            Service
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-2 text-right font-medium"
                          >
                            Billed
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-2 text-right font-medium"
                          >
                            Allowed
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-2 text-right font-medium"
                          >
                            Plan paid
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2 text-right font-medium"
                          >
                            You may owe
                          </th>
                        </tr>
                      </thead>
                      <tbody className="tnum divide-y divide-line">
                        {claim.lines.map((l) => (
                          <tr key={l.code}>
                            <td className="px-4 py-2.5">
                              <span className="block font-medium text-ink">
                                {l.description}
                              </span>
                              <span className="block text-sm text-ink-3">
                                {l.code}
                                {l.remark && ` · ${l.remark}`}
                              </span>
                              {l.status === "denied" && (
                                <StatusBadge tone="warn" className="mt-1">
                                  Denied
                                </StatusBadge>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-right">
                              {money(l.billed)}
                            </td>
                            <td className="px-3 py-2.5 text-right">
                              {l.status === "pending" ? "—" : money(l.allowed)}
                            </td>
                            <td className="px-3 py-2.5 text-right">
                              {l.status === "pending" ? "—" : money(l.paid)}
                            </td>
                            <td className="px-4 py-2.5 text-right font-medium">
                              {l.status === "pending"
                                ? "Not decided"
                                : money(l.patient)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="border-t border-line px-4 py-3 text-sm text-ink-3">
                    “Allowed” is the price Horizon agreed to pay this provider.
                    “You may owe” is Horizon’s estimate. Your actual bill comes
                    from the provider.
                  </p>
                </Card>
              ) : bill ? (
                <Card className="overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <OrgMark orgId={bill.orgId} name={name} size="sm" />
                      <div>
                        <p className="font-medium text-ink">Bill from {name}</p>
                        <p className="text-sm text-ink-3">
                          {bill.via === "manual"
                            ? `Entered by you${bill.addedOn ? ` on ${shortDate(bill.addedOn)}` : ""}`
                            : `From your ${orgById(bill.orgId)?.portalName}`}
                        </p>
                      </div>
                    </div>
                    <StatusBadge tone="info" icon={Receipt}>
                      Request for payment
                    </StatusBadge>
                  </div>
                  <div className="px-4 py-3">
                    <DataList
                      items={[
                        {
                          label: "Statement date",
                          value: fullDate(bill.statementDate),
                        },
                        {
                          label: "Account",
                          value: <span className="tnum">{bill.account}</span>,
                        },
                        {
                          label: "Total charges",
                          value: (
                            <span className="tnum">
                              {money(bill.totalCharge)}
                            </span>
                          ),
                        },
                        {
                          label: "Insurance paid",
                          value: (
                            <span className="tnum">
                              {c.notSubmitted
                                ? "Never billed to insurance"
                                : money(bill.insurancePaid)}
                            </span>
                          ),
                        },
                        {
                          label: "Adjustments",
                          value: (
                            <span className="tnum">
                              {money(bill.adjustments)}
                            </span>
                          ),
                        },
                        {
                          label: st === "paid" ? "Amount paid" : "Amount due",
                          value: (
                            <span className="tnum text-lg font-semibold">
                              {money(
                                st === "paid"
                                  ? (bill.paidAmount ?? bill.amountDue)
                                  : bill.amountDue,
                              )}
                            </span>
                          ),
                          hint:
                            st === "paid"
                              ? `Paid ${fullDate(bill.paidOn!)} · ${bill.paidWith}`
                              : `Due ${fullDate(bill.dueDate)}`,
                        },
                      ]}
                    />
                    {claim?.patientMayOwe !== undefined && (
                      <p className="mt-2 flex items-center gap-2 text-sm text-ink-2">
                        <CircleCheck
                          className="size-4 text-success"
                          aria-hidden
                        />
                        Matches Horizon’s “you may owe” amount of{" "}
                        {money(claim.patientMayOwe)}.
                      </p>
                    )}
                    {bill.via === "manual" && bill.note && (
                      <p className="mt-2 text-sm text-ink-3">{bill.note}</p>
                    )}
                  </div>
                </Card>
              ) : (
                <Card className="p-5 text-center">
                  <p className="font-medium text-ink">No bill yet</p>
                  <p className="mt-1 text-sm text-ink-3">
                    {st === "awaiting-insurance"
                      ? "Providers usually bill after the insurer decides."
                      : `If ${name} mails or emails a bill, add it here so we can check it against Horizon’s statement.`}
                  </p>
                  {st === "eob-only" && (
                    <Button
                      variant="secondary"
                      className="mt-3"
                      icon={<FilePlus className="size-4" aria-hidden />}
                      onClick={() => setAddOpen(true)}
                    >
                      Add bill by hand
                    </Button>
                  )}
                </Card>
              )}
            </div>
          </Disclosure>

          <Disclosure title="Timeline">
            <CaseFlow c={c} />
            <div className="mt-4">
              <Timeline events={c.timeline} />
            </div>
          </Disclosure>

          <Disclosure title="Contacts">
            <ul className="space-y-2">
              {[c.providerOrgId, claim?.payerOrgId]
                .filter((x) => x !== undefined)
                .filter((x) => !!orgById(x))
                .map((id) => {
                  const o = orgById(id)!;
                  const phone = o.billingPhone ?? o.phone;
                  return (
                    <li key={id} className="flex items-center gap-3">
                      <OrgMark orgId={id} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {o.name}
                        </span>
                        <span className="block text-sm text-ink-3">
                          {id === "horizon"
                            ? "Member services"
                            : "Billing office"}
                        </span>
                      </span>
                      {phone && (
                        <a
                          href={`tel:${phone.replace(/\D/g, "")}`}
                          className="inline-flex size-11 items-center justify-center rounded-lg text-ink-2 hover:bg-sunken hover:text-ink"
                          aria-label={`Call ${o.name} at ${phone}`}
                        >
                          <Phone className="size-4" aria-hidden />
                        </a>
                      )}
                    </li>
                  );
                })}
            </ul>
            {!isConnected(s, c.providerOrgId) && orgById(c.providerOrgId) && (
              <ButtonLink
                href={`/connections?connect=${c.providerOrgId}`}
                variant="secondary"
                block
                className="mt-3"
                icon={<Link2 className="size-4" aria-hidden />}
              >
                Connect {orgById(c.providerOrgId)!.shortName}
              </ButtonLink>
            )}
          </Disclosure>
        </div>
      </div>

      {bill && (
        <PayDialog c={c} open={payOpen} onClose={() => setPayOpen(false)} />
      )}
      <FlagDialog c={c} open={flagOpen} onClose={() => setFlagOpen(false)} />
      <AddBillDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        linkCaseId={c.id}
      />
    </Page>
  );
}

const denialSteps = [
  {
    id: "call-horizon",
    title: "Call Horizon",
    detail: "Ask them to reprocess with authorization PA-77120-H.",
    phone: "(555) 018-4000",
  },
  {
    id: "ask-lakeside",
    title: "Call Lakeside referrals",
    detail: "Ask them to send the approval to Horizon.",
    phone: "(555) 016-7340",
  },
  {
    id: "call-clearview",
    title: "Call Clearview billing",
    detail: "Ask them to hold the account during the review.",
    phone: "(555) 019-3315",
  },
  {
    id: "appeal",
    title: "Appeal if Horizon says no",
    detail: "Deadline Apr 14, 2027. Include the referral letter.",
  },
];

function DenialReview({ c }: { c: BillingCase }) {
  const s = useAppState();
  const toast = useToast();
  const denial = c.claim!.denial!;
  const st = caseStatus(c);
  const done = s.cases[c.id]?.stepsDone ?? [];

  const copy = async () => {
    const text = `Claim ${c.claim!.number} · Date of service ${fullDate(c.serviceDate)} · ${providerName(c)}\nDenial: ${denial.code} (${denial.payerWording})\nPrior authorization: PA-77120-H, approved Sep 9, 2026, valid through Dec 8, 2026\nMember ID: HZN-4471-0923`;
    try {
      await navigator.clipboard.writeText(text);
      toast({ message: "Claim details copied." });
    } catch {
      toast({
        message: "Couldn’t copy. Your browser blocked clipboard access.",
        tone: "error",
      });
    }
  };

  return (
    <section aria-labelledby="denial-title" className="space-y-8">
      <Callout
        tone="warn"
        headingLevel={2}
        title={<span id="denial-title">Horizon denied part of this claim</span>}
      >
        {denial.plain}
        <details className="mt-2">
          <summary className="inline-flex min-h-11 items-center font-medium text-ink-2 underline decoration-line-strong underline-offset-4">
            Horizon’s exact wording
          </summary>
          <blockquote className="mb-1 border-l-2 border-warn-line pl-3 text-ink">
            “{denial.payerWording}”{" "}
            <span className="text-ink-3">(code {denial.code})</span>
          </blockquote>
        </details>
      </Callout>

      <div>
        <h3 className="font-medium text-ink">Why it may be wrong</h3>
        <ul className="mt-2 space-y-2">
          {denial.evidence.map((e, i) => (
            <li key={i} className="flex gap-2.5 text-sm text-ink-2">
              <CircleCheck
                className="mt-0.5 size-4 shrink-0 text-ink-3"
                aria-hidden
              />
              <span>
                {e.text}{" "}
                {e.recordId && (
                  <a
                    href={`/records?id=${e.recordId}`}
                    className="font-medium text-accent hover:underline underline-offset-4"
                  >
                    View referral letter
                  </a>
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-ink-3">
          Only Horizon can decide whether the denial stands.
        </p>
      </div>

      {st !== "needs-review" && (
        <Callout tone="info" icon={Flag} title="You flagged this charge">
          It isn’t counted as owed while the review is open.
        </Callout>
      )}

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-medium text-ink">Next steps</h3>
          <p className="text-sm text-ink-3">
            {done.length} of {denialSteps.length} done
          </p>
        </div>
        <ol className="mt-2 divide-y divide-line rounded-xl border border-line">
          {denialSteps.map((step) => (
            <li key={step.id} className="px-3 py-1">
              <Checkbox
                strikeWhenChecked
                checked={done.includes(step.id)}
                onChange={(v) =>
                  actions.updateCase(c.id, (o) => ({
                    ...o,
                    stepsDone: v
                      ? [...(o.stepsDone ?? []), step.id]
                      : (o.stepsDone ?? []).filter((x) => x !== step.id),
                  }))
                }
                description={
                  <>
                    {step.detail}
                    {step.phone && (
                      <>
                        {" "}
                        <a
                          href={`tel:${step.phone.replace(/\D/g, "")}`}
                          className="font-medium text-accent hover:underline underline-offset-4"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {step.phone}
                        </a>
                      </>
                    )}
                  </>
                }
              >
                <span className="font-medium">{step.title}</span>
              </Checkbox>
            </li>
          ))}
        </ol>
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 mt-2"
          icon={<Copy className="size-4" aria-hidden />}
          onClick={copy}
        >
          Copy claim details for the call
        </Button>
      </div>
    </section>
  );
}
