import {
  ArrowDown,
  ArrowUp,
  Check,
  MessageSquare,
  NotebookPen,
} from "lucide-react";
import { useState } from "react";
import { orgById } from "../../../data/organizations";
import { recordCategoryLabels } from "../../../data/records";
import { cx, fullDate, syncTime, time } from "../../../lib/format";
import { actions, useAppState } from "../../../lib/store";
import type { HealthRecord, LabResult } from "../../../lib/types";
import { MessageDialog } from "../../shared/message-dialog";
import { Button } from "../../ui/button";
import {
  BackLink,
  Disclosure,
  OrgMark,
  OriginalRecord,
  Page,
} from "../../ui/misc";
import { Callout, StatusText } from "../../ui/status";
import { useToast } from "../../ui/toast";
import { RecordStatus } from "./record-parts";

export function RecordDetail({
  record: r,
  onBack,
}: {
  record: HealthRecord;
  onBack: () => void;
}) {
  const s = useAppState();
  const toast = useToast();
  const org = orgById(r.orgId);
  const conn = s.connections.find((c) => c.orgId === r.orgId);
  const [askOpen, setAskOpen] = useState(false);
  const isNorthstarLab =
    r.category === "lab" && r.orgId === "northstar" && r.id.endsWith("oct14");
  const question = `Can we go over my ${r.title.toLowerCase()} results from Oct 14?`;
  const added = s.appointments["appt-raman-nov3"]?.questions.includes(question);

  return (
    <Page>
      <BackLink onClick={onBack}>Records</BackLink>
      <header className="mb-8">
        <p className="text-sm font-medium text-ink-3">
          {recordCategoryLabels[r.category].label}
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink">
          {r.title}
        </h1>
        {r.plainTitle && <p className="mt-1 text-ink-2">{r.plainTitle}</p>}
        <p className="mt-2 text-sm text-ink-3">
          {fullDate(r.date)}
          {r.category === "lab" && ` · Resulted ${time(r.date)}`}
          {r.clinician && ` · ${r.clinician}`}
        </p>
        <div className="mt-3">
          <RecordStatus record={r} />
        </div>
        {r.category === "lab" && (
          <div className="mt-6 flex flex-wrap gap-2">
            {isNorthstarLab && (
              <Button
                variant="secondary"
                size="sm"
                disabled={added}
                icon={
                  added ? (
                    <Check className="size-4" aria-hidden />
                  ) : (
                    <NotebookPen className="size-4" aria-hidden />
                  )
                }
                onClick={() => {
                  actions.updateAppointment("appt-raman-nov3", (a) => ({
                    ...a,
                    questions: [...a.questions, question],
                  }));
                  toast({
                    message: "Added to your questions for Dr. Raman on Nov 3.",
                  });
                }}
              >
                {added ? "Added to Nov 3 visit" : "Ask at my Nov 3 visit"}
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              icon={<MessageSquare className="size-4" aria-hidden />}
              onClick={() => setAskOpen(true)}
            >
              Message {r.orgId === "lakeside" ? "Lakeside" : "Northstar"}
            </Button>
          </div>
        )}
      </header>

      <div className="space-y-10">
        <p className="text-ink">{r.summary}</p>

        {r.explain && (
          <Callout tone="info" title="What this means">
            {r.explain}
          </Callout>
        )}

        {r.results && (
          <section aria-labelledby="results-title">
            <h2
              id="results-title"
              className="border-b border-line pb-2 text-lg font-semibold"
            >
              Results
            </h2>
            <ul className="divide-y divide-line">
              {r.results.map((res) => (
                <ResultRow key={res.name} result={res} />
              ))}
            </ul>
            <p className="mt-3 text-xs text-ink-3">
              Reference ranges come from the lab that ran the test and can
              differ between labs. A result outside the range isn’t a diagnosis
              on its own. Your clinician looks at it alongside your history.
            </p>
          </section>
        )}

        <div className="divide-y divide-line border-y border-line">
          <Disclosure title="Where this came from" meta={org?.shortName}>
            <div className="flex items-center gap-3">
              <OrgMark orgId={r.orgId} />
              <div className="min-w-0">
                <p className="font-medium text-ink">{org?.name}</p>
                <p className="text-sm text-ink-3">{org?.kindLabel}</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-ink-3">
              {conn
                ? `Shared through your ${org?.portalName} connection. Last synced ${syncTime(conn.lastSynced)}.`
                : "Received outside a connected portal."}
            </p>
          </Disclosure>
          <Disclosure title="Original record" defaultOpen={!r.results}>
            <OriginalRecord text={r.original} />
          </Disclosure>
        </div>
      </div>

      <MessageDialog
        open={askOpen}
        onClose={() => setAskOpen(false)}
        orgId={r.orgId}
        to={`${r.orgId === "lakeside" ? "Dr. Ellery" : "Dr. Raman"}’s care team · ${org?.shortName}`}
        subject={`Question about my ${r.title} (${fullDate(r.date)})`}
        body={`Hi,\n\nI saw my ${r.title.toLowerCase()} results in my portal. Could you help me understand what they mean for me?\n\nThank you,\nAlex Morgan`}
        onSent={() => {
          setAskOpen(false);
          toast({ message: `Message sent to ${org?.shortName}.` });
        }}
      />
    </Page>
  );
}

function ResultRow({ result: x }: { result: LabResult }) {
  const out = x.flag !== "normal";
  return (
    <li className="py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-medium text-ink">{x.name}</h3>
          {x.explain && <p className="text-sm text-ink-3">{x.explain}</p>}
        </div>
        <p className="shrink-0 text-right">
          <span className="sr-only">Your result: </span>
          <span className="tnum text-xl font-semibold text-ink">
            {x.display}
          </span>
          <span className="ml-1 text-sm text-ink-3">{x.unit}</span>
        </p>
      </div>
      <RangeBar result={x} />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
        {out ? (
          <StatusText
            tone="warn"
            icon={x.flag === "high" ? ArrowUp : ArrowDown}
          >
            {x.flag === "high" ? "Above range" : "Below range"}
          </StatusText>
        ) : (
          <StatusText tone="success">In range</StatusText>
        )}
        <span className="text-ink-3">
          Range <span className="tnum text-ink-2">{x.range}</span>
        </span>
      </div>
    </li>
  );
}

/** Decorative position marker; the text below carries the meaning. */
function RangeBar({ result: x }: { result: LabResult }) {
  const lo = x.low ?? x.high! * 0.5;
  const hi = x.high ?? x.low! * 2;
  const span = hi - lo;
  const min = Math.max(0, lo - span * 0.6);
  const max = hi + span * 0.6;
  const pct = (v: number) =>
    Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100));
  const bandStart = x.low !== undefined ? pct(x.low) : 0;
  const bandEnd = x.high !== undefined ? pct(x.high) : 100;
  return (
    <div className="relative mt-3 h-1.5 rounded-full bg-sunken" aria-hidden>
      <div
        className="absolute inset-y-0 rounded-full bg-success/25"
        style={{ left: `${bandStart}%`, width: `${bandEnd - bandStart}%` }}
      />
      <div
        className={cx(
          "absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-canvas",
          x.flag === "normal" ? "bg-success" : "bg-warn",
        )}
        style={{ left: `${pct(x.value)}%` }}
      />
    </div>
  );
}
