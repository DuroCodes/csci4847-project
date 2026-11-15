import {
  BadgeCheck,
  Check,
  MessageSquare,
  NotebookPen,
  Phone,
  PhoneCall,
  TriangleAlert,
  Undo2,
} from "lucide-react";
import { useState } from "react";
import { orgById } from "../../../data/organizations";
import { cx, demoNow, shortDate } from "../../../lib/format";
import { actions, useAppState } from "../../../lib/store";
import type { DiscrepancyStatus, Medication } from "../../../lib/types";
import { MessageDialog } from "../../shared/message-dialog";
import { Button, ButtonLink } from "../../ui/button";
import { Dialog } from "../../ui/dialog";
import { Checkbox, SelectField, TextArea } from "../../ui/fields";
import { OrgMark } from "../../ui/misc";
import { Callout } from "../../ui/status";
import { useToast } from "../../ui/toast";

const contacts = [
  {
    label: "Dr. Ellery’s office at Lakeside",
    phrase: "Dr. Ellery’s office at Lakeside",
  },
  {
    label: "A pharmacist at Cedar Pharmacy",
    phrase: "a pharmacist at Cedar Pharmacy",
  },
  {
    label: "Dr. Raman’s office at Northstar",
    phrase: "Dr. Raman’s office at Northstar",
  },
];

const bottleQuestion =
  "Which metoprolol dose should I take? Lakeside’s plan says 50 mg, but my bottle and Northstar say 25 mg.";

export function DiscrepancyPanel({ med }: { med: Medication }) {
  const s = useAppState();
  const toast = useToast();
  const d = s.discrepancies[med.id] ?? {
    status: "needs-review" as DiscrepancyStatus,
  };
  const [messageOpen, setMessageOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const lakeside = orgById("lakeside")!;
  const cedar = orgById("cedar")!;
  const questions = s.appointments["appt-cardio-oct26"]?.questions ?? [];
  const questionAdded = questions.includes(bottleQuestion);

  const sorted = [...med.sources].sort(
    (a, b) => +new Date(b.updated) - +new Date(a.updated),
  );

  const markContacted = (via: string) => {
    actions.updateDiscrepancy(med.id, {
      status: "contacted",
      contactedVia: via,
      contactedOn: demoNow().toISOString(),
    });
  };

  return (
    <section
      aria-labelledby="discrepancy-title"
      className={cx(
        "rounded-xl border bg-surface shadow-card",
        d.status === "confirmed" ? "border-success-line" : "border-warn-line",
      )}
    >
      <div
        className={cx(
          "flex gap-3 rounded-t-xl px-4 py-4 sm:px-5",
          d.status === "confirmed" ? "bg-success-soft" : "bg-warn-soft",
        )}
      >
        {d.status === "confirmed" ? (
          <BadgeCheck
            className="mt-0.5 size-6 shrink-0 text-success"
            aria-hidden
          />
        ) : (
          <TriangleAlert
            className="mt-0.5 size-6 shrink-0 text-warn"
            aria-hidden
          />
        )}
        <div className="min-w-0">
          <h2
            id="discrepancy-title"
            className="text-xl font-semibold leading-snug text-ink"
          >
            {d.status === "confirmed"
              ? "Confirmed with your care team"
              : "Your medication instructions don't match."}
          </h2>
          <p className="mt-1 text-sm text-ink-2">
            {d.status === "confirmed"
              ? "Other records may show the old dose until each office updates them."
              : d.status === "contacted"
                ? `You contacted ${d.contactedVia}${d.contactedOn ? ` on ${shortDate(d.contactedOn)}` : ""}. Waiting to hear back.`
                : "Only your care team can say which dose is current."}
          </p>
        </div>
      </div>

      <div className="space-y-5 px-4 py-4 sm:px-5">
        {d.status === "confirmed" && (
          <Callout
            tone="success"
            icon={NotebookPen}
            title={`Your note from ${d.confirmedBy}`}
            actions={
              <Button
                variant="secondary"
                size="sm"
                icon={<Undo2 className="size-4" aria-hidden />}
                onClick={() => {
                  actions.updateDiscrepancy(med.id, {
                    status: "contacted",
                    confirmedBy: undefined,
                    confirmedNote: undefined,
                    confirmedOn: undefined,
                  });
                  toast({ message: "Reopened." });
                }}
              >
                Reopen
              </Button>
            }
          >
            <p className="whitespace-pre-line text-ink">“{d.confirmedNote}”</p>
            <p className="mt-1 text-sm text-ink-3">
              Saved {d.confirmedOn && shortDate(d.confirmedOn)}. Your note only;
              no medical record was changed.
            </p>
          </Callout>
        )}

        <table className="w-full text-left text-sm">
          <caption className="sr-only">
            Metoprolol dose by source, newest first
          </caption>
          <thead className="text-sm text-ink-3">
            <tr className="border-b border-line">
              <th scope="col" className="py-2 pr-3 font-medium">
                Source
              </th>
              <th scope="col" className="py-2 pr-3 font-medium">
                Dose
              </th>
              <th scope="col" className="py-2 text-right font-medium">
                Updated
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {sorted.map((src) => (
              <tr key={src.id}>
                <td className="py-2.5 pr-3">
                  <span className="font-medium text-ink">
                    {orgById(src.orgId)?.shortName}
                  </span>
                  <span className="block text-sm text-ink-3">{src.label}</span>
                </td>
                <td className="tnum py-2.5 pr-3 font-medium text-ink">
                  {src.dose}
                </td>
                <td className="py-2.5 text-right text-ink-2">
                  {shortDate(src.updated)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {d.status !== "confirmed" && (
          <>
            <p className="text-sm text-ink-2">
              <strong className="font-semibold text-ink">
                Don’t change how you take this based on this app.
              </strong>{" "}
              If you feel faint, have chest pain, or trouble breathing, call
              911.
            </p>

            <div>
              <h3 className="font-medium text-ink">
                Ask someone who can confirm
              </h3>
              <ul className="mt-1 divide-y divide-line">
                <ContactRow
                  title="Dr. Ellery, Lakeside"
                  detail="Wrote the 50 mg plan"
                  done={d.contactedVia?.includes("Lakeside")}
                >
                  <ButtonLink
                    href={`tel:${lakeside.phone!.replace(/\D/g, "")}`}
                    variant="secondary"
                    size="sm"
                    icon={<Phone className="size-4" aria-hidden />}
                  >
                    Call
                  </ButtonLink>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<MessageSquare className="size-4" aria-hidden />}
                    onClick={() => setMessageOpen(true)}
                  >
                    Message
                  </Button>
                </ContactRow>
                <ContactRow
                  title="Cedar Pharmacy"
                  detail="Filled the 25 mg tablets"
                  done={d.contactedVia?.includes("Cedar")}
                >
                  <ButtonLink
                    href={`tel:${cedar.phone!.replace(/\D/g, "")}`}
                    variant="secondary"
                    size="sm"
                    icon={<Phone className="size-4" aria-hidden />}
                  >
                    Call
                  </ButtonLink>
                </ContactRow>
                <ContactRow
                  title="Cardiology visit, Mon Oct 26"
                  detail="Bring all your bottles"
                  done={questionAdded}
                >
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={questionAdded}
                    icon={
                      questionAdded ? (
                        <Check className="size-4" aria-hidden />
                      ) : (
                        <NotebookPen className="size-4" aria-hidden />
                      )
                    }
                    onClick={() => {
                      actions.updateAppointment("appt-cardio-oct26", (a) => ({
                        ...a,
                        questions: [...a.questions, bottleQuestion],
                      }));
                      toast({ message: "Added to your questions for Monday." });
                    }}
                  >
                    {questionAdded ? "Question added" : "Add question"}
                  </Button>
                </ContactRow>
              </ul>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-line pt-4">
              <Button
                variant="primary"
                icon={<BadgeCheck className="size-4" aria-hidden />}
                onClick={() => setConfirmOpen(true)}
              >
                Record confirmation
              </Button>
              {d.status === "needs-review" && (
                <Button
                  variant="secondary"
                  icon={<PhoneCall className="size-4" aria-hidden />}
                  onClick={() => setContactOpen(true)}
                >
                  I’ve contacted them
                </Button>
              )}
            </div>
          </>
        )}
      </div>

      <MessageDialog
        open={messageOpen}
        onClose={() => setMessageOpen(false)}
        orgId="lakeside"
        to="Dr. Marcus Ellery’s care team · Lakeside"
        subject="Question about my metoprolol dose"
        body={`Hi Dr. Ellery's team,\n\nMy Lakeside medication action plan from Oct 6 says metoprolol succinate ER 50 mg once daily. My prescription bottle from Cedar Pharmacy (filled Sep 28) and Northstar's medication list both say 25 mg once daily.\n\nCould you confirm which dose I should be taking, and send any update to Cedar Pharmacy and Dr. Raman at Northstar?\n\nThank you,\nAlex Morgan (DOB 03/14/1984)`}
        onSent={() => {
          setMessageOpen(false);
          markContacted("Dr. Ellery’s office at Lakeside");
          toast({ message: "Message sent to Lakeside." });
        }}
      />

      <ContactedDialog
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        onSave={(via) => {
          setContactOpen(false);
          markContacted(via);
          toast({ message: `Noted. Waiting to hear back from ${via}.` });
        }}
      />

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onSave={(by, note) => {
          setConfirmOpen(false);
          actions.updateDiscrepancy(med.id, {
            status: "confirmed",
            confirmedBy: by,
            confirmedNote: note,
            confirmedOn: demoNow().toISOString(),
          });
          toast({
            message: "Saved your confirmation note.",
            action: {
              label: "Undo",
              onClick: () =>
                actions.updateDiscrepancy(med.id, {
                  status: d.status,
                  confirmedBy: undefined,
                  confirmedNote: undefined,
                  confirmedOn: undefined,
                }),
            },
          });
        }}
      />
    </section>
  );
}

function ContactRow({
  title,
  detail,
  done,
  children,
}: {
  title: string;
  detail: string;
  done?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="font-medium text-ink">
          {title}
          {done && (
            <span className="ml-2 inline-flex items-baseline gap-1 [&>svg]:self-center text-sm font-medium text-success">
              <Check className="size-3.5" aria-hidden /> Contacted
            </span>
          )}
        </p>
        <p className="text-sm text-ink-3">{detail}</p>
      </div>
      <div className="flex gap-2">{children}</div>
    </li>
  );
}

function ContactedDialog({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (via: string) => void;
}) {
  const [via, setVia] = useState(contacts[0].phrase);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="sm"
      title="Who did you contact?"
      description="We’ll keep this on your list until the instructions are confirmed."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => onSave(via)}>
            Save
          </Button>
        </>
      }
    >
      <SelectField
        label="I contacted"
        value={via}
        onChange={(e) => setVia(e.target.value)}
      >
        {contacts.map((c) => (
          <option key={c.phrase} value={c.phrase}>
            {c.label}
          </option>
        ))}
      </SelectField>
    </Dialog>
  );
}

function ConfirmDialog({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (by: string, note: string) => void;
}) {
  const [by, setBy] = useState(contacts[0].label);
  const [note, setNote] = useState("");
  const [ack, setAck] = useState(false);
  const [errors, setErrors] = useState<{ note?: string; ack?: string }>({});

  const save = () => {
    const e: typeof errors = {};
    if (note.trim().length < 5)
      e.note = "Write down what they told you, in your own words.";
    if (!ack) e.ack = "Please confirm you understand before saving.";
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave(by, note.trim());
    setNote("");
    setAck(false);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Record what your care team told you"
      description="Only save this after a clinician or pharmacist has confirmed the instructions."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save}>
            Save confirmation
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <SelectField
          label="Who confirmed the instructions?"
          value={by}
          onChange={(e) => setBy(e.target.value)}
        >
          {contacts.map((c) => (
            <option key={c.label}>{c.label}</option>
          ))}
        </SelectField>
        <TextArea
          label="What did they tell you?"
          hint="For example: the dose they confirmed and whether a new prescription is being sent."
          value={note}
          error={errors.note}
          onChange={(e) => setNote(e.target.value)}
        />
        <div className="rounded-lg bg-sunken px-3 py-1">
          <Checkbox checked={ack} onChange={setAck}>
            I understand this note doesn’t change my records at Lakeside,
            Northstar, or Cedar Pharmacy.
          </Checkbox>
        </div>
        {errors.ack && (
          <p className="text-sm font-medium text-danger">{errors.ack}</p>
        )}
        <div className="flex items-center gap-2 text-sm text-ink-3">
          <OrgMark orgId="lakeside" size="sm" />
          Ask each office to update its own list so all your sources match.
        </div>
      </div>
    </Dialog>
  );
}
