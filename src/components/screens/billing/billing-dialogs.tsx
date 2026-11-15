import { CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { organizations } from "../../../data/organizations";
import { demoNow, fullDate, money } from "../../../lib/format";
import { allCases, caseStatus, providerName } from "../../../lib/selectors";
import { actions, useAppState } from "../../../lib/store";
import type {
  Bill,
  BillingCase,
  BillStatus,
  Dispute,
} from "../../../lib/types";
import { Button } from "../../ui/button";
import { Dialog } from "../../ui/dialog";
import { Checkbox, SelectField, TextArea, TextField } from "../../ui/fields";
import { Callout } from "../../ui/status";
import { useToast } from "../../ui/toast";

const todayIso = () => demoNow().toISOString().slice(0, 10);

/* ── Pay ───────────────────────────────────────────────────────── */

export function PayDialog({
  c,
  open,
  onClose,
}: {
  c: BillingCase;
  open: boolean;
  onClose: () => void;
}) {
  const toast = useToast();
  const [method, setMethod] = useState("Card ending 4417");
  const [phase, setPhase] = useState<"form" | "processing" | "done">("form");
  const [confirmation, setConfirmation] = useState("");

  useEffect(() => {
    if (open) setPhase("form");
  }, [open]);

  const pay = () => {
    setPhase("processing");
    window.setTimeout(() => {
      setConfirmation(`TSR-${Math.floor(100000 + Math.random() * 899999)}`);
      actions.updateCase(c.id, (o) => ({
        ...o,
        status: "paid",
        paidOn: todayIso(),
        paidAmount: c.bill!.amountDue,
        paidWith: method,
        events: [
          ...(o.events ?? []),
          {
            date: todayIso(),
            kind: "payment",
            title: `You paid ${money(c.bill!.amountDue)}`,
            detail: `${method}.`,
          },
        ],
      }));
      setPhase("done");
    }, 1200);
  };

  const close = () => {
    if (phase === "done")
      toast({ message: `Payment recorded for ${providerName(c)}.` });
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      size="sm"
      title={phase === "done" ? "Payment confirmed" : `Pay ${providerName(c)}`}

      footer={
        phase === "done" ? (
          <Button variant="primary" onClick={close}>
            Done
          </Button>
        ) : (
          <>
            <Button
              variant="secondary"
              onClick={close}
              disabled={phase === "processing"}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={pay}
              loading={phase === "processing"}
            >
              {phase === "processing"
                ? "Processing…"
                : `Pay ${money(c.bill!.amountDue)}`}
            </Button>
          </>
        )
      }
    >
      {phase === "done" ? (
        <div className="py-2 text-center">
          <CircleCheck className="mx-auto size-10 text-success" aria-hidden />
          <p className="tnum mt-3 text-2xl font-semibold">
            {money(c.bill!.amountDue)}
          </p>
          <p className="mt-1 text-ink-2">
            Paid to {providerName(c)} with {method.toLowerCase()}.
          </p>
          <p className="mt-3 text-sm text-ink-3">Confirmation {confirmation}</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg bg-sunken p-3.5">
            <p className="text-sm text-ink-3">
              Amount due · account {c.bill!.account}
            </p>
            <p className="tnum text-3xl font-semibold tracking-tight text-ink">
              {money(c.bill!.amountDue)}
            </p>
            <p className="text-sm text-ink-3">
              Due {fullDate(c.bill!.dueDate)}. Insurance has already paid its
              share.
            </p>
          </div>
          <fieldset>
            <legend className="text-sm font-medium text-ink">Pay with</legend>
            <div className="mt-2 space-y-2">
              {["Card ending 4417", "Bank account ending 0921"].map((m) => (
                <label
                  key={m}
                  className="flex min-h-12 items-center gap-3 rounded-lg border border-line px-3 has-[:checked]:border-ink"
                >
                  <input
                    type="radio"
                    name="method"
                    checked={method === m}
                    onChange={() => setMethod(m)}
                    className="size-5 accent-[var(--color-ink)]"
                  />
                  <span className="font-medium text-ink">{m}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </Dialog>
  );
}

/* ── Flag for review ──────────────────────────────────────────── */

const flagReasons = [
  "Insurance denial may be wrong — the test was approved in advance",
  "I was charged for something I didn’t receive",
  "This looks like a duplicate charge",
  "The amount doesn’t match my explanation of benefits",
  "Something else",
];

export function FlagDialog({
  c,
  open,
  onClose,
}: {
  c: BillingCase;
  open: boolean;
  onClose: () => void;
}) {
  const toast = useToast();
  const [reason, setReason] = useState(
    c.claim?.denial ? flagReasons[0] : flagReasons[2],
  );
  const [note, setNote] = useState(
    c.claim?.denial
      ? `Horizon denied the imaging charge for "authorization absent" (${c.claim.denial.code}), but Lakeside's referral shows prior authorization PA-77120-H approved Sep 9, valid through Dec 8.`
      : "",
  );
  const [pause, setPause] = useState(true);
  const prev = c.bill?.status ?? "due";

  const submit = () => {
    const dispute: Dispute = {
      openedOn: todayIso(),
      reason,
      note: note.trim() || undefined,
      pauseReminders: pause,
    };
    actions.updateCase(c.id, (o) => ({
      ...o,
      status: "disputed",
      dispute,
      stepsDone: o.stepsDone ?? [],
      events: [
        ...(o.events ?? []),
        {
          date: todayIso(),
          kind: "you",
          title: "You flagged this charge for review",
          detail: `${reason}.${pause ? " Payment reminders paused in Tessera." : ""}`,
        },
      ],
    }));
    onClose();
    toast({
      message:
        "Flagged for review. Next, contact Horizon and the billing office.",
      action: {
        label: "Undo",
        onClick: () =>
          actions.updateCase(c.id, (o) => ({
            ...o,
            status: prev as BillStatus,
            dispute: undefined,
            events: (o.events ?? []).filter(
              (e) => e.title !== "You flagged this charge for review",
            ),
          })),
      },
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Flag this charge for review"
      description="This marks the bill as disputed in Tessera and gives you next steps. It doesn’t contact anyone for you."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            Flag for review
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <SelectField
          label="What seems wrong?"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        >
          {flagReasons.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </SelectField>
        <TextArea
          label="Notes for yourself"
          optional
          hint="Helpful when you call. We filled in details from your records."
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <div className="rounded-lg bg-sunken px-3 py-1">
          <Checkbox
            checked={pause}
            onChange={setPause}
            description="We’ll stop counting this bill as owed while the review is open."
          >
            Pause payment reminders for this bill
          </Checkbox>
        </div>
      </div>
    </Dialog>
  );
}

/* ── Add an external bill ─────────────────────────────────────── */

export function AddBillDialog({
  open,
  onClose,
  linkCaseId,
}: {
  open: boolean;
  onClose: () => void;
  linkCaseId?: string;
}) {
  const s = useAppState();
  const toast = useToast();
  const linkable = allCases(s).filter((c) => caseStatus(c) === "eob-only");
  const [form, setForm] = useState({
    org: "",
    description: "",
    serviceDate: "",
    amount: "",
    dueDate: "",
    account: "",
    link: linkCaseId ?? "",
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof form, string>>
  >({});

  useEffect(() => {
    if (!open) return;
    const linked = linkable.find((c) => c.id === linkCaseId);
    setForm({
      org: linked ? providerName(linked) : "",
      description: linked ? linked.title : "",
      serviceDate: linked ? linked.serviceDate : "",
      amount: linked?.claim?.patientMayOwe
        ? String(linked.claim.patientMayOwe)
        : "",
      dueDate: "",
      account: "",
      link: linkCaseId ?? "",
    });
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, linkCaseId]);

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const submit = () => {
    const e: typeof errors = {};
    if (!form.org.trim()) e.org = "Enter the name on the bill.";
    if (!form.description.trim())
      e.description =
        "Say what the bill is for, like “Lab test” or “Ambulance”.";
    if (!form.serviceDate)
      e.serviceDate = "Enter the date of service printed on the bill.";
    const amount = Number(form.amount);
    if (!form.amount || Number.isNaN(amount) || amount <= 0)
      e.amount = "Enter the amount due, like 38.20.";
    if (!form.dueDate) e.dueDate = "Enter the due date.";
    setErrors(e);
    if (Object.keys(e).length) return;

    const known = organizations.find(
      (o) => o.name.toLowerCase() === form.org.trim().toLowerCase(),
    );
    const linked = linkable.find((c) => c.id === form.link);
    const matchesEob =
      linked?.claim?.patientMayOwe !== undefined &&
      Math.abs(linked.claim.patientMayOwe - amount) < 0.005;
    const status: BillStatus = matchesEob ? "due" : "needs-review";
    const bill: Bill = {
      orgId: known?.id ?? "manual",
      orgName: known ? undefined : form.org.trim(),
      via: "manual",
      addedOn: todayIso(),
      statementDate: todayIso(),
      account: form.account.trim() || "Not provided",
      totalCharge: linked?.claim?.billed ?? amount,
      insurancePaid: linked?.claim?.insurancePaid ?? 0,
      adjustments: linked?.claim?.adjustments ?? 0,
      amountDue: amount,
      dueDate: form.dueDate,
      status,
      note: matchesEob
        ? "Matches what your insurer says you may owe."
        : linked
          ? "This amount doesn’t match what your insurer says you may owe. Ask the billing office why."
          : "We couldn’t match this bill to an insurance claim. Check whether it was sent to insurance before you pay.",
    };
    const event = {
      date: todayIso(),
      kind: "you" as const,
      title: "You added the bill",
      detail: `Entered by hand. ${known ? `${known.shortName} isn’t connected.` : "This organization isn’t connected."}`,
    };

    if (linked) {
      actions.updateCase(linked.id, (o) => ({
        ...o,
        bill,
        status,
        events: [...(o.events ?? []), event],
      }));
    } else {
      actions.addManualCase({
        id: `manual-${Date.now()}`,
        title: form.description.trim(),
        serviceDate: form.serviceDate,
        providerOrgId: known?.id ?? "manual",
        providerName: known ? undefined : form.org.trim(),
        bill,
        manual: true,
        timeline: [
          {
            date: form.serviceDate,
            kind: "service",
            title: "Service date on the bill",
            detail: form.org.trim(),
          },
          {
            date: todayIso(),
            kind: "bill",
            title: "Bill received",
            detail: `${money(amount)} due ${fullDate(form.dueDate)}.`,
          },
          event,
        ],
      });
    }
    onClose();
    toast({
      message: matchesEob
        ? "Bill added and matched to your insurance statement."
        : "Bill added. We marked it for review first.",
    });
  };

  const linkedPreview = linkable.find((c) => c.id === form.link);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title="Add a bill by hand"
      description="For paper or emailed bills from organizations that aren’t connected."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            Add bill
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <TextField
            label="Who sent the bill?"
            list="known-orgs"
            value={form.org}
            onChange={set("org")}
            error={errors.org}
            placeholder="e.g. Metro Pathology Group"
            autoComplete="off"
          />
          <datalist id="known-orgs">
            {organizations.map((o) => (
              <option key={o.id} value={o.name} />
            ))}
          </datalist>
        </div>
        <div className="sm:col-span-2">
          <TextField
            label="What is it for?"
            value={form.description}
            onChange={set("description")}
            error={errors.description}
            placeholder="e.g. Urinalysis"
          />
        </div>
        <TextField
          label="Date of service"
          type="date"
          value={form.serviceDate}
          onChange={set("serviceDate")}
          error={errors.serviceDate}
        />
        <TextField
          label="Amount due"
          inputMode="decimal"
          prefix="$"
          value={form.amount}
          onChange={set("amount")}
          error={errors.amount}
          placeholder="0.00"
        />
        <TextField
          label="Due date"
          type="date"
          value={form.dueDate}
          onChange={set("dueDate")}
          error={errors.dueDate}
        />
        <TextField
          label="Account number"
          optional
          value={form.account}
          onChange={set("account")}
        />
        <div className="sm:col-span-2">
          <SelectField
            label="Match to an insurance statement"
            optional
            hint="Matching lets us check the bill against what your insurer says you owe."
            value={form.link}
            onChange={set("link")}
          >
            <option value="">No match / not sure</option>
            {linkable.map((c) => (
              <option key={c.id} value={c.id}>
                {providerName(c)} · {c.title} · may owe{" "}
                {money(c.claim?.patientMayOwe ?? 0)}
              </option>
            ))}
          </SelectField>
        </div>
        {linkedPreview && (
          <div className="sm:col-span-2">
            <Callout
              tone="info"
              title="We’ll compare this bill with Horizon’s statement"
            >
              Horizon says you may owe{" "}
              {money(linkedPreview.claim?.patientMayOwe ?? 0)} for this service.
              If the bill asks for a different amount, we’ll mark it for review
              instead of counting it as owed.
            </Callout>
          </div>
        )}
      </div>
    </Dialog>
  );
}
