import { useEffect, useState } from "react";
import { insurancePlan } from "../../../data/patient";
import { fullDate } from "../../../lib/format";
import { actions, useAppState } from "../../../lib/store";
import type { Appointment } from "../../../lib/types";
import { Button } from "../../ui/button";
import { Dialog } from "../../ui/dialog";
import { Checkbox, TextArea } from "../../ui/fields";
import { useToast } from "../../ui/toast";

export function CheckInDialog({
  appt,
  open,
  onClose,
}: {
  appt: Appointment;
  open: boolean;
  onClose: () => void;
}) {
  const { profile } = useAppState();
  const toast = useToast();
  const [checks, setChecks] = useState({
    details: false,
    insurance: false,
    meds: false,
  });
  const [reason, setReason] = useState(appt.reason ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (open) {
      setChecks({ details: false, insurance: false, meds: false });
      setError(undefined);
    }
  }, [open]);

  const submit = () => {
    if (!checks.details || !checks.insurance || !checks.meds) {
      setError(
        "Please confirm each section. If something is wrong, call the office before your visit.",
      );
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      actions.updateAppointment(appt.id, (a) => ({ ...a, checkedIn: true }));
      onClose();
      toast({
        message:
          "You’re checked in. Lakeside will see your answers before you arrive.",
      });
    }, 900);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Check in online"
      description={`${appt.title} · ${appt.clinician}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Not now
          </Button>
          <Button variant="primary" loading={submitting} onClick={submit}>
            {submitting ? "Checking in…" : "Complete check-in"}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Section title="1. Your details">
          <p>
            {profile.firstName} {profile.lastName} · Born{" "}
            {fullDate(profile.dob)}
            <br />
            {profile.phone} · {profile.email}
          </p>
          <Checkbox
            checked={checks.details}
            onChange={(v) => setChecks((c) => ({ ...c, details: v }))}
          >
            These details are correct
          </Checkbox>
        </Section>
        <Section title="2. Insurance">
          <p>
            Horizon Health Insurance · {insurancePlan.planName}
            <br />
            Member ID {insurancePlan.memberId} · Specialist copay $
            {insurancePlan.specialistCopay}
          </p>
          <Checkbox
            checked={checks.insurance}
            onChange={(v) => setChecks((c) => ({ ...c, insurance: v }))}
          >
            This is still my insurance
          </Checkbox>
        </Section>
        <Section title="3. Medications">
          <p>
            Lakeside will review your medications at the visit. Your metoprolol
            instructions don’t match across your records, so bring every bottle
            you have.
          </p>
          <Checkbox
            checked={checks.meds}
            onChange={(v) => setChecks((c) => ({ ...c, meds: v }))}
          >
            I’ll bring my medication bottles
          </Checkbox>
        </Section>
        <TextArea
          label="4. Reason for visit"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          hint="Lakeside filled this in. Add anything that’s changed."
        />
        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    </Dialog>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="rounded-lg border border-line p-3.5">
      <legend className="px-1 font-medium text-ink">{title}</legend>
      <div className="text-sm text-ink-2">{children}</div>
    </fieldset>
  );
}
