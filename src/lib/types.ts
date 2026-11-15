export type ScreenId =
  | "home"
  | "medications"
  | "records"
  | "appointments"
  | "billing"
  | "connections"
  | "notifications"
  | "settings"
  | "more";

export type Tone =
  "neutral" | "info" | "success" | "warn" | "danger" | "accent";

/* ── Organizations & connections ─────────────────────────────── */

export type OrgCategory =
  "hospital" | "clinic" | "pharmacy" | "insurance" | "lab-imaging" | "billing";

export interface Organization {
  id: string;
  name: string;
  shortName: string;
  category: OrgCategory;
  kindLabel: string;
  city: string;
  initials: string;
  /** OKLCH hue used for the organization's monogram tile */
  hue: number;
  phone?: string;
  billingPhone?: string;
  portalName: string;
  /** Simulated result when a patient tries to connect */
  outcome: "success" | "unavailable" | "credentials";
  shares: string[];
  sampleRecords: SampleRecord[];
}

export interface SampleRecord {
  title: string;
  detail: string;
  date: string;
  category: RecordCategory | "pharmacy" | "billing";
}

export type ConnectionStatus =
  "connected" | "needs-reauth" | "syncing" | "error" | "disconnected";

export interface Connection {
  orgId: string;
  status: ConnectionStatus;
  connectedOn: string;
  lastSynced: string | null;
  recordCount: number;
  message?: string;
}

/* ── Medications ─────────────────────────────────────────────── */

export type MedVerification = "conflict" | "reconciled" | "incomplete";

export interface MedSource {
  id: string;
  orgId: string;
  label: string;
  kind: "action-plan" | "medication-list" | "pharmacy-label";
  author: string;
  updated: string;
  dose: string;
  frequency: string;
  instruction: string;
  note?: string;
  /** Whether the source came through a connected portal or was entered by the patient */
  via: "connected" | "entered-by-you";
  original: string;
}

export interface Refill {
  pharmacy: string;
  rxNumber: string;
  lastFilled: string;
  quantity: string;
  refillsLeft: number;
  nextRefill: string;
}

export interface Medication {
  id: string;
  name: string;
  brand?: string;
  form: string;
  purpose: string;
  /** Plain dosage summary; omitted when sources disagree */
  dosage?: string;
  prescriber: string;
  prescriberRole: string;
  orgId: string;
  status: "active" | "discontinued";
  verification: MedVerification;
  updated: string;
  sources: MedSource[];
  refill?: Refill;
  discontinued?: { on: string; by: string; reason: string };
  incompleteReason?: string;
  history: { date: string; text: string }[];
}

export type DiscrepancyStatus = "needs-review" | "contacted" | "confirmed";

export interface DiscrepancyState {
  status: DiscrepancyStatus;
  contactedVia?: string;
  contactedOn?: string;
  confirmedBy?: string;
  confirmedNote?: string;
  confirmedOn?: string;
}

/* ── Health records ──────────────────────────────────────────── */

export type RecordCategory =
  | "lab"
  | "condition"
  | "note"
  | "immunization"
  | "procedure"
  | "allergy"
  | "visit";

export type ResultFlag = "high" | "low" | "normal";

export interface LabResult {
  name: string;
  value: number;
  display: string;
  unit: string;
  range: string;
  low?: number;
  high?: number;
  flag: ResultFlag;
  explain?: string;
}

export interface HealthRecord {
  id: string;
  category: RecordCategory;
  title: string;
  plainTitle?: string;
  date: string;
  orgId: string;
  clinician?: string;
  summary: string;
  explain?: string;
  status?: string;
  results?: LabResult[];
  original: string;
  pending?: boolean;
  /** True for records imported by a connection made during the demo */
  imported?: boolean;
}

/* ── Appointments ────────────────────────────────────────────── */

export type AppointmentKind = "confirmed" | "requested" | "reminder";

export interface Appointment {
  id: string;
  kind: AppointmentKind;
  title: string;
  clinician?: string;
  specialty?: string;
  orgId?: string;
  start?: string;
  durationMin?: number;
  mode?: "in-person" | "telehealth";
  location?: { name: string; address: string; detail?: string };
  prep: string[];
  checkIn?: "available" | "not-yet";
  checkInNote?: string;
  reason?: string;
  requestedOn?: string;
  preferredTimes?: string;
  dueLabel?: string;
  past?: boolean;
  summaryRecordId?: string;
  note?: string;
}

export interface AppointmentState {
  checkedIn?: boolean;
  prepDone: number[];
  questions: string[];
  changeRequested?: "reschedule" | "cancel";
}

/* ── Billing ─────────────────────────────────────────────────── */

export interface ClaimLine {
  code: string;
  description: string;
  billed: number;
  allowed: number;
  paid: number;
  patient: number;
  status: "paid" | "denied" | "pending";
  remark?: string;
}

export interface Claim {
  number: string;
  payerOrgId: string;
  submitted: string;
  processed?: string;
  expectedBy?: string;
  status: "pending" | "paid" | "partially-denied" | "denied";
  billed: number;
  allowed?: number;
  insurancePaid?: number;
  adjustments?: number;
  patientMayOwe?: number;
  lines: ClaimLine[];
  eob?: { id: string; issued: string };
  denial?: {
    code: string;
    payerWording: string;
    plain: string;
    evidence: { text: string; recordId?: string }[];
    appealBy: string;
  };
  estimate?: string;
}

export type BillStatus = "due" | "paid" | "needs-review" | "disputed";

export interface Bill {
  orgId: string;
  orgName?: string;
  via: "connected" | "manual";
  addedOn?: string;
  statementDate: string;
  account: string;
  totalCharge: number;
  insurancePaid: number;
  adjustments: number;
  amountDue: number;
  dueDate: string;
  status: BillStatus;
  paidOn?: string;
  paidAmount?: number;
  paidWith?: string;
  note?: string;
}

export interface TimelineEvent {
  date: string;
  title: string;
  detail: string;
  kind:
    | "service"
    | "claim"
    | "decision"
    | "eob"
    | "bill"
    | "you"
    | "payment"
    | "authorization";
}

export interface Dispute {
  openedOn: string;
  reason: string;
  note?: string;
  reference?: string;
  expectedBy?: string;
  pauseReminders: boolean;
}

export interface BillingCase {
  id: string;
  title: string;
  plainTitle?: string;
  serviceDate: string;
  providerOrgId: string;
  providerName?: string;
  orderedBy?: string;
  appointmentId?: string;
  claim?: Claim;
  /** True when the service was never sent to insurance */
  notSubmitted?: boolean;
  bill?: Bill;
  dispute?: Dispute;
  timeline: TimelineEvent[];
  manual?: boolean;
}

export interface CaseOverride {
  status?: BillStatus;
  paidOn?: string;
  paidAmount?: number;
  paidWith?: string;
  dispute?: Dispute;
  stepsDone?: string[];
  events?: TimelineEvent[];
  bill?: Bill;
}

/* ── Notifications & settings ────────────────────────────────── */

export interface AppNotification {
  id: string;
  kind: "medication" | "lab" | "appointment" | "claim" | "bill" | "connection";
  priority: "attention" | "update";
  title: string;
  body: string;
  date: string;
  href: string;
  read: boolean;
}

export interface Preferences {
  theme: "system" | "light" | "dark";
  textSize: "default" | "large" | "larger";
  reduceMotion: boolean;
  highContrast: boolean;
  notify: Record<AppNotification["kind"], boolean>;
  channels: { push: boolean; email: boolean; sms: boolean };
}

export interface Profile {
  firstName: string;
  lastName: string;
  preferredName: string;
  dob: string;
  email: string;
  phone: string;
  pronouns: string;
}
