import { appointments as seedAppointments } from "../data/appointments";
import { billingCases } from "../data/billing";
import { orgById, organizations } from "../data/organizations";
import { records as seedRecords } from "../data/records";
import { shortDate, toDate } from "./format";
import type { AppState } from "./store";
import type {
  Appointment,
  BillingCase,
  HealthRecord,
  Medication,
  RecordCategory,
} from "./types";

/* ── Billing ─────────────────────────────────────────────────── */

export type CaseStatus =
  | "due"
  | "paid"
  | "needs-review"
  | "disputed"
  | "awaiting-insurance"
  | "eob-only";

export const resolveCase = (c: BillingCase, s: AppState) => {
  const o = s.cases[c.id];
  if (!o) return c;
  const baseBill = o.bill ?? c.bill;
  const bill = baseBill
    ? {
        ...baseBill,
        status: o.status ?? baseBill.status,
        paidOn: o.paidOn ?? baseBill.paidOn,
        paidAmount: o.paidAmount ?? baseBill.paidAmount,
        paidWith: o.paidWith ?? baseBill.paidWith,
      }
    : undefined;
  return {
    ...c,
    bill,
    dispute: o.dispute ?? c.dispute,
    timeline: [...c.timeline, ...(o.events ?? [])],
  };
};

export const allCases = (s: AppState) => {
  return [...s.manualCases, ...billingCases]
    .map((c) => resolveCase(c, s))
    .sort(
      (a, b) =>
        toDate(b.serviceDate).getTime() - toDate(a.serviceDate).getTime(),
    );
};

export const caseStatus = (c: BillingCase) => {
  if (c.bill) return c.bill.status;
  if (c.claim?.status === "pending") return "awaiting-insurance";
  return "eob-only";
};

export const providerName = (c: BillingCase) => {
  return (
    c.providerName ??
    orgById(c.providerOrgId)?.name ??
    c.bill?.orgName ??
    "Unknown organization"
  );
};

export const billingSummary = (s: AppState) => {
  const cases = allCases(s);
  const due = cases.filter((c) => caseStatus(c) === "due");
  const review = cases.filter((c) => caseStatus(c) === "needs-review");
  const disputed = cases.filter((c) => caseStatus(c) === "disputed");
  const pending = cases.filter((c) => caseStatus(c) === "awaiting-insurance");
  const eobOnly = cases.filter((c) => caseStatus(c) === "eob-only");
  const paid = cases.filter((c) => caseStatus(c) === "paid");
  const sum = (list: BillingCase[]) =>
    list.reduce((t, c) => t + (c.bill?.amountDue ?? 0), 0);
  return {
    cases,
    due: due.sort(
      (a, b) =>
        toDate(a.bill!.dueDate).getTime() - toDate(b.bill!.dueDate).getTime(),
    ),
    dueTotal: sum(due),
    review,
    reviewTotal: sum(review),
    disputed,
    disputedTotal: sum(disputed),
    pending,
    pendingBilled: pending.reduce((t, c) => t + (c.claim?.billed ?? 0), 0),
    eobOnly,
    eobMayOwe: eobOnly.reduce((t, c) => t + (c.claim?.patientMayOwe ?? 0), 0),
    paid,
    paidTotal: paid.reduce((t, c) => t + (c.bill?.paidAmount ?? 0), 0),
  };
};

/* ── Medications ─────────────────────────────────────────────── */

export type MedDisplayState =
  | "conflict"
  | "contacted"
  | "confirmed"
  | "reconciled"
  | "incomplete"
  | "discontinued";

export const medDisplayState = (m: Medication, s: AppState) => {
  if (m.status === "discontinued") return "discontinued";
  if (m.verification === "conflict") {
    const d = s.discrepancies[m.id]?.status ?? "needs-review";
    if (d === "confirmed") return "confirmed";
    if (d === "contacted") return "contacted";
    return "conflict";
  }
  return m.verification;
};

/* ── Records & appointments ──────────────────────────────────── */

export const allRecords = (s: AppState) => {
  const imported: HealthRecord[] = [];
  for (const conn of s.connections) {
    const org = orgById(conn.orgId);
    if (
      !org ||
      conn.status === "disconnected" ||
      seedRecords.some((r) => r.orgId === org.id)
    )
      continue;
    org.sampleRecords.forEach((r, i) => {
      if (r.category === "pharmacy" || r.category === "billing") return;
      imported.push({
        id: `imported-${org.id}-${i}`,
        category: r.category as RecordCategory,
        title: r.title,
        date: r.date,
        orgId: org.id,
        summary: r.detail,
        original: `${org.name.toUpperCase()}\n${r.title}\nDate: ${shortDate(r.date)}\n${r.detail}`,
        imported: true,
      });
    });
  }
  return [...imported, ...seedRecords].sort(
    (a, b) => toDate(b.date).getTime() - toDate(a.date).getTime(),
  );
};

export const allAppointments = (s: AppState) => {
  return [...s.requestedAppointments, ...seedAppointments];
};

export const upcomingAppointments = (s: AppState) => {
  return allAppointments(s)
    .filter(
      (a) =>
        a.kind === "confirmed" &&
        !a.past &&
        a.start &&
        s.appointments[a.id]?.changeRequested !== "cancel",
    )
    .sort((a, b) => toDate(a.start!).getTime() - toDate(b.start!).getTime());
};

/* ── Connections ─────────────────────────────────────────────── */

export const connectionSummary = (s: AppState) => {
  const active = s.connections.filter((c) => c.status !== "disconnected");
  const issues = active.filter(
    (c) => c.status === "needs-reauth" || c.status === "error",
  );
  return { active, issues, count: active.length };
};

export const isConnected = (s: AppState, orgId: string) =>
  s.connections.some((c) => c.orgId === orgId && c.status !== "disconnected");

export const directory = organizations;

/* ── Home: to-do list ───────────────────────────────────────── */

export interface ActionItem {
  id: string;
  urgent: boolean;
  kind: "claim" | "connection" | "appointment";
  title: string;
  detail: string;
  href: string;
  when?: string;
}

/** Medication and bill items live in their own Home cards, so they aren't repeated here. */
export const actionItems = (s: AppState) => {
  const items: ActionItem[] = [];

  const echo = allCases(s).find((c) => c.id === "case-echo");
  if (echo && caseStatus(echo) === "needs-review") {
    items.push({
      id: "act-claim",
      urgent: true,
      kind: "claim",
      title: "Review a denied claim",
      detail: "Horizon didn’t cover $1,850",
      href: "/billing?id=case-echo",
      when: "Due Nov 15",
    });
  }

  const horizon = s.connections.find((c) => c.orgId === "horizon");
  if (
    horizon &&
    (horizon.status === "needs-reauth" || horizon.status === "error")
  ) {
    items.push({
      id: "act-conn",
      urgent: false,
      kind: "connection",
      title: "Reconnect Horizon",
      detail: "Sign-in expired Oct 21",
      href: "/connections?id=horizon",
    });
  }

  const cardio = s.appointments["appt-cardio-oct26"];
  if (!cardio?.checkedIn && cardio?.changeRequested !== "cancel") {
    items.push({
      id: "act-checkin",
      urgent: false,
      kind: "appointment",
      title: "Check in for cardiology",
      detail: "Mon, Oct 26 · 9:30 AM",
      href: "/appointments?id=appt-cardio-oct26",
    });
  }

  return items;
};
