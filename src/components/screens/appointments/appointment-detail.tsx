import {
  CalendarPlus,
  Plus,
  Trash,
  TriangleAlert,
  Video,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { billingCases } from "../../../data/billing";
import { orgById } from "../../../data/organizations";
import { fullDate, toDate, weekdayDate } from "../../../lib/format";
import { medDisplayState } from "../../../lib/selectors";
import { medications } from "../../../data/medications";
import { actions, useAppState } from "../../../lib/store";
import type { Appointment } from "../../../lib/types";
import { Button, ButtonLink } from "../../ui/button";
import { List, ListRow, Section } from "../../ui/card";
import { Dialog } from "../../ui/dialog";
import { Checkbox, TextArea } from "../../ui/fields";
import { BackLink, DataList, Page } from "../../ui/misc";
import { Callout, StatusText } from "../../ui/status";
import { useToast } from "../../ui/toast";
import { apptStatus, timeRange } from "./appt-parts";
import { CheckInDialog } from "./check-in-dialog";

const downloadIcs = (a: Appointment) => {
  const start = toDate(a.start!);
  const end = new Date(start.getTime() + (a.durationMin ?? 30) * 60_000);
  const stamp = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const org = orgById(a.orgId!);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tessera demo//EN",
    "BEGIN:VEVENT",
    `UID:${a.id}@tessera.demo`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${a.title} with ${a.clinician}`,
    `LOCATION:${a.mode === "telehealth" ? "Video visit" : (a.location?.address ?? "")}`,
    `DESCRIPTION:${org?.name ?? ""}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${a.id}.ics`;
  link.click();
  URL.revokeObjectURL(url);
};

export function AppointmentDetail({
  appt: a,
  onBack,
}: {
  appt: Appointment;
  onBack: () => void;
}) {
  const s = useAppState();
  const toast = useToast();
  const st = s.appointments[a.id] ?? { prepDone: [], questions: [] };
  const org = a.orgId ? orgById(a.orgId) : undefined;
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [changeOpen, setChangeOpen] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  const related = billingCases.find((c) => c.appointmentId === a.id);
  const metoprolol = medications.find((m) => m.id === "metoprolol")!;
  const medFlag =
    a.id === "appt-cardio-oct26" &&
    ["conflict", "contacted"].includes(medDisplayState(metoprolol, s));
  const upcoming = a.kind === "confirmed" && !a.past;

  useEffect(() => {
    if (window.location.hash === "#prepare") {
      requestAnimationFrame(() =>
        document.getElementById("prepare")?.scrollIntoView({ block: "start" }),
      );
    }
  }, []);

  const addQuestion = () => {
    const q = newQuestion.trim();
    if (!q) return;
    actions.updateAppointment(a.id, (x) => ({
      ...x,
      questions: [...x.questions, q],
    }));
    setNewQuestion("");
  };

  const status = apptStatus(a, st);

  return (
    <Page>
      <BackLink onClick={onBack}>Appointments</BackLink>
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          {a.title}
        </h1>
        <p className="mt-1 text-ink-2">
          {a.start ? (
            <>
              {weekdayDate(a.start)} ·{" "}
              <span className="tnum">{timeRange(a)}</span>
            </>
          ) : (
            (a.dueLabel ?? `Requested ${fullDate(a.requestedOn!)}`)
          )}
        </p>
        <div className="mt-3">
          <StatusText tone={status.tone} icon={status.icon}>
            {status.label}
          </StatusText>
        </div>

        {upcoming && (
          <>
            <div className="mt-6 flex flex-wrap gap-2">
              {a.checkIn === "available" && !st.checkedIn && (
                <Button
                  variant="primary"
                  onClick={() => setCheckInOpen(true)}
                  disabled={st.changeRequested === "cancel"}
                >
                  Check in online
                </Button>
              )}
              {a.mode === "telehealth" && (
                <Button
                  variant="primary"
                  disabled
                  icon={<Video className="size-4" aria-hidden />}
                  aria-describedby="visit-note"
                >
                  Join video visit
                </Button>
              )}
              <Button
                variant="secondary"
                icon={<CalendarPlus className="size-4" aria-hidden />}
                onClick={() => {
                  downloadIcs(a);
                  toast({ message: "Calendar file downloaded." });
                }}
              >
                Add to calendar
              </Button>
              {!st.changeRequested ? (
                <Button variant="ghost" onClick={() => setChangeOpen(true)}>
                  Reschedule or cancel
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  icon={<X className="size-4" aria-hidden />}
                  onClick={() => {
                    actions.updateAppointment(a.id, (x) => ({
                      ...x,
                      changeRequested: undefined,
                    }));
                    toast({ message: "Change request withdrawn." });
                  }}
                >
                  Withdraw change request
                </Button>
              )}
            </div>
            {a.checkInNote &&
              (a.mode === "telehealth" ||
                (a.checkIn === "available" && !st.checkedIn)) && (
                <p id="visit-note" className="mt-2 text-sm text-ink-3">
                  {a.checkInNote}
                </p>
              )}
          </>
        )}
      </header>

      <div className="space-y-12">
        {(a.kind !== "confirmed" || st.changeRequested || medFlag) && (
          <div className="space-y-3">
            {a.kind === "requested" && (
              <Callout
                tone="info"
                title="This is a request, not a booked appointment"
              >
                {a.note}
              </Callout>
            )}
            {a.kind === "reminder" && (
              <Callout
                tone="neutral"
                title="This is your own reminder"
                actions={
                  <ButtonLink
                    href="/connections?add=clinic"
                    variant="secondary"
                    size="sm"
                  >
                    Connect a dental office
                  </ButtonLink>
                }
              >
                {a.note}
              </Callout>
            )}
            {st.changeRequested && (
              <Callout
                tone="info"
                title={
                  st.changeRequested === "cancel"
                    ? "You asked to cancel this visit"
                    : "You asked to reschedule"
                }
              >
                {org?.shortName} will contact you to confirm. Until they do, the
                original time still stands.
              </Callout>
            )}
            {medFlag && (
              <Callout
                tone="warn"
                title="Bring your metoprolol bottle"
                actions={
                  <ButtonLink
                    href="/medications?id=metoprolol"
                    variant="secondary"
                    size="sm"
                  >
                    Review discrepancy
                  </ButtonLink>
                }
              >
                Your metoprolol instructions don’t match across your records.
                This visit is a good time to ask Dr. Ellery to confirm the dose.
              </Callout>
            )}
          </div>
        )}

        <Section id="details-title" title="Details">
          <DataList
            items={[
              ...(a.clinician
                ? [{ label: "With", value: a.clinician, hint: a.specialty }]
                : []),
              ...(org
                ? [
                    {
                      label: "Organization",
                      value: org.name,
                      hint: org.phone ?? org.billingPhone,
                    },
                  ]
                : []),
              ...(a.mode
                ? [
                    a.mode === "telehealth"
                      ? {
                          label: "Where",
                          value: "Video visit",
                          hint: "Link sent through Northstar’s portal",
                        }
                      : {
                          label: "Where",
                          value: a.location?.name,
                          hint: a.location?.address,
                        },
                  ]
                : []),
              ...(a.reason ? [{ label: "Reason", value: a.reason }] : []),
              ...(a.preferredTimes
                ? [{ label: "Times you prefer", value: a.preferredTimes }]
                : []),
              ...(a.location?.detail
                ? [{ label: "Getting there", value: a.location.detail }]
                : []),
            ]}
          />
          {a.note && a.past && (
            <p className="mt-3 text-sm text-ink-3">{a.note}</p>
          )}
        </Section>

        {upcoming && (
          <Section id="prepare" title="Prepare">
            <p className="mt-3 text-sm text-ink-3">
              {st.prepDone.length} of {a.prep.length} done · from{" "}
              {org?.shortName}’s instructions
            </p>
            <div className="mt-1 divide-y divide-line">
              {a.prep.map((p, i) => (
                <Checkbox
                  key={p}
                  strikeWhenChecked
                  checked={st.prepDone.includes(i)}
                  onChange={(v) =>
                    actions.updateAppointment(a.id, (x) => ({
                      ...x,
                      prepDone: v
                        ? [...x.prepDone, i]
                        : x.prepDone.filter((n) => n !== i),
                    }))
                  }
                >
                  {p}
                </Checkbox>
              ))}
            </div>

            <h3 className="mt-6 font-medium text-ink">Questions to ask</h3>
            {st.questions.length === 0 ? (
              <p className="mt-1 text-sm text-ink-3">
                Add anything you want to remember to ask.
              </p>
            ) : (
              <ul className="mt-1 divide-y divide-line">
                {st.questions.map((q, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <p className="min-w-0 flex-1 py-2 text-sm text-ink">{q}</p>
                    <button
                      type="button"
                      className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-ink-3 hover:bg-sunken hover:text-ink"
                      aria-label={`Remove question: ${q}`}
                      onClick={() =>
                        actions.updateAppointment(a.id, (x) => ({
                          ...x,
                          questions: x.questions.filter((_, n) => n !== i),
                        }))
                      }
                    >
                      <Trash className="size-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                addQuestion();
              }}
            >
              <label htmlFor="new-question" className="sr-only">
                New question
              </label>
              <input
                id="new-question"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="Type a question"
                className="min-h-11 min-w-0 flex-1 rounded-lg border border-line-strong bg-surface px-3 text-base shadow-card placeholder:text-ink-3"
              />
              <Button
                type="submit"
                variant="secondary"
                icon={<Plus className="size-4" aria-hidden />}
                disabled={!newQuestion.trim()}
              >
                Add
              </Button>
            </form>
          </Section>
        )}

        {(a.summaryRecordId || related) && (
          <Section id="related" title="Related">
            <List>
              {a.summaryRecordId && (
                <ListRow
                  href={`/records?id=${a.summaryRecordId}`}
                  title={
                    a.id === "past-echo-sep18"
                      ? "Echocardiogram report"
                      : "Visit summary"
                  }
                  sub="Health record"
                />
              )}
              {related && (
                <ListRow
                  href={`/billing?id=${related.id}`}
                  title="Bill & insurance claim"
                  sub={related.title}
                  note={related.id === "case-echo" ? "Needs review" : undefined}
                  tone="warn"
                  icon={related.id === "case-echo" ? TriangleAlert : undefined}
                />
              )}
            </List>
          </Section>
        )}
      </div>

      <CheckInDialog
        appt={a}
        open={checkInOpen}
        onClose={() => setCheckInOpen(false)}
      />
      <ChangeDialog
        appt={a}
        open={changeOpen}
        onClose={() => setChangeOpen(false)}
      />
    </Page>
  );
}

function ChangeDialog({
  appt: a,
  open,
  onClose,
}: {
  appt: Appointment;
  open: boolean;
  onClose: () => void;
}) {
  const toast = useToast();
  const [choice, setChoice] = useState<"reschedule" | "cancel">("reschedule");
  const [note, setNote] = useState("");
  const org = orgById(a.orgId!);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Reschedule or cancel"
      description={`${org?.shortName} will confirm any change. Until then, your appointment stays booked.`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Keep appointment
          </Button>
          <Button
            variant={choice === "cancel" ? "danger" : "primary"}
            onClick={() => {
              actions.updateAppointment(a.id, (x) => ({
                ...x,
                changeRequested: choice,
              }));
              onClose();
              toast({ message: `Request sent to ${org?.shortName}.` });
            }}
          >
            Send request
          </Button>
        </>
      }
    >
      <fieldset>
        <legend className="font-medium text-ink">
          What would you like to do?
        </legend>
        <div className="mt-2 space-y-2">
          {(
            [
              [
                "reschedule",
                "Find a new time",
                "The office will offer new times.",
              ],
              [
                "cancel",
                "Cancel this visit",
                "You can request a new visit later.",
              ],
            ] as const
          ).map(([value, label, hint]) => (
            <label
              key={value}
              className="flex min-h-11 items-start gap-3 rounded-lg border border-line p-3 has-[:checked]:border-ink"
            >
              <input
                type="radio"
                name="change"
                value={value}
                checked={choice === value}
                onChange={() => setChoice(value)}
                className="mt-1 size-5 accent-[var(--color-ink)]"
              />
              <span>
                <span className="block font-medium text-ink">{label}</span>
                <span className="block text-sm text-ink-3">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-4">
        <TextArea
          label="Note for the office"
          optional
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
    </Dialog>
  );
}
