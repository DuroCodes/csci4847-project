import { useState } from "react";
import { demoNow } from "../../../lib/format";
import { actions } from "../../../lib/store";
import { Button } from "../../ui/button";
import { Dialog } from "../../ui/dialog";
import { Checkbox, SelectField, TextArea } from "../../ui/fields";
import { useToast } from "../../ui/toast";

const providers = [
  {
    value: "northstar",
    label: "Northstar Medical Center · Primary care (Dr. Raman)",
    specialty: "Primary care",
  },
  {
    value: "lakeside",
    label: "Lakeside Specialty Clinic · Cardiology (Dr. Ellery)",
    specialty: "Cardiology",
  },
];
const reasons = [
  "Follow-up visit",
  "New symptom or concern",
  "Vaccine",
  "Prescription question",
  "Something else",
];
const times = ["Weekday mornings", "Weekday afternoons", "Video visit is fine"];

export function RequestAppointmentDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const toast = useToast();
  const [provider, setProvider] = useState(providers[0].value);
  const [reason, setReason] = useState(reasons[0]);
  const [details, setDetails] = useState("");
  const [prefs, setPrefs] = useState<string[]>([times[0]]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  const submit = () => {
    if (!prefs.length) {
      setError("Pick at least one time that works for you.");
      return;
    }
    setSending(true);
    window.setTimeout(() => {
      const p = providers.find((x) => x.value === provider)!;
      actions.addAppointmentRequest({
        id: `req-${Date.now()}`,
        kind: "requested",
        title: reason,
        specialty: p.specialty,
        orgId: provider,
        requestedOn: demoNow().toISOString(),
        preferredTimes: prefs.join(", "),
        reason: details || undefined,
        prep: [],
        note: "The office usually replies within 2 business days. Nothing is booked until they confirm a time.",
      });
      setSending(false);
      setDetails("");
      onClose();
      toast({ message: "Request sent. It’s listed under Not booked yet." });
    }, 800);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Request an appointment"
      description="The office will reply with available times. This doesn’t book anything yet."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={sending} onClick={submit}>
            {sending ? "Sending…" : "Send request"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <SelectField
          label="Who would you like to see?"
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
        >
          {providers.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="What’s it for?"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        >
          {reasons.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </SelectField>
        <TextArea
          label="Anything the office should know?"
          optional
          rows={3}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />
        <fieldset>
          <legend className="text-sm font-medium text-ink">
            Times that work for you
          </legend>
          {times.map((t) => (
            <Checkbox
              key={t}
              checked={prefs.includes(t)}
              onChange={(v) => {
                setPrefs((p) => (v ? [...p, t] : p.filter((x) => x !== t)));
                setError(undefined);
              }}
            >
              {t}
            </Checkbox>
          ))}
          {error && <p className="text-sm font-medium text-danger">{error}</p>}
        </fieldset>
      </div>
    </Dialog>
  );
}
