import { Send } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { TextArea, TextField } from "../ui/fields";
import { OrgMark } from "../ui/misc";

/** Mock secure-message composer. Nothing is actually sent. */
export function MessageDialog({
  open,
  onClose,
  orgId,
  to,
  subject: initialSubject,
  body: initialBody,
  onSent,
}: {
  open: boolean;
  onClose: () => void;
  orgId: string;
  to: string;
  subject: string;
  body: string;
  onSent: () => void;
}) {
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState(initialBody);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (open) {
      setSubject(initialSubject);
      setBody(initialBody);
      setError(undefined);
      setSending(false);
    }
  }, [open, initialSubject, initialBody]);

  const send = () => {
    if (body.trim().length < 10) {
      setError("Add a short message so your care team knows what you need.");
      return;
    }
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      onSent();
    }, 900);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Send a secure message"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={send}
            loading={sending}
            icon={!sending && <Send className="size-4" aria-hidden />}
          >
            {sending ? "Sending…" : "Send message"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-lg bg-sunken px-3 py-2.5">
          <OrgMark orgId={orgId} />
          <div className="min-w-0">
            <p className="text-sm text-ink-3">To</p>
            <p className="font-medium text-ink">{to}</p>
          </div>
        </div>
        <TextField
          label="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
        <TextArea
          label="Message"
          rows={7}
          value={body}
          error={error}
          hint="We drafted this from your records. Edit anything you like."
          onChange={(e) => {
            setBody(e.target.value);
            if (error) setError(undefined);
          }}
        />
      </div>
    </Dialog>
  );
}
