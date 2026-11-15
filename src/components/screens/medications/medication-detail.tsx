import { MessageSquare, NotebookPen, Phone } from "lucide-react";
import { useState } from "react";
import { orgById } from "../../../data/organizations";
import { cx, fullDate, shortDate } from "../../../lib/format";
import { medDisplayState } from "../../../lib/selectors";
import { actions, useAppState } from "../../../lib/store";
import type { Medication, MedSource } from "../../../lib/types";
import { MessageDialog } from "../../shared/message-dialog";
import { Button, ButtonLink } from "../../ui/button";
import {
  BackLink,
  DataList,
  Disclosure,
  HeroNumber,
  OrgMark,
  OriginalRecord,
  Page,
} from "../../ui/misc";
import { Callout, StatusText } from "../../ui/status";
import { useToast } from "../../ui/toast";
import { DiscrepancyPanel } from "./discrepancy-panel";
import { medStatusMeta } from "./med-status";

export function MedicationDetail({
  med,
  onBack,
}: {
  med: Medication;
  onBack: () => void;
}) {
  const s = useAppState();
  const toast = useToast();
  const state = medDisplayState(med, s);
  const meta = medStatusMeta[state];
  const org = orgById(med.orgId);
  const [askOpen, setAskOpen] = useState(false);
  const isConflict = med.verification === "conflict";
  const doses = new Set(med.sources.map((x) => x.dose));
  const visitQuestions = s.appointments["appt-raman-nov3"]?.questions ?? [];
  const albuterolQuestion =
    "Do I still need my albuterol inhaler prescription? The record is from Feb 2025.";
  const [dose, schedule] = (med.dosage ?? "").split(" · ");

  return (
    <Page>
      <BackLink onClick={onBack}>Medications</BackLink>

      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          {med.name}
        </h1>
        <p className="mt-1 text-sm text-ink-3">
          {[med.brand, med.purpose].filter(Boolean).join(" · ")}
        </p>
        {!isConflict && dose && (
          <div className="mt-6">
            <HeroNumber value={dose}>
              {schedule && <p>{schedule}</p>}
            </HeroNumber>
          </div>
        )}
        <p className="mt-4 text-sm">
          <StatusText tone={meta.tone} icon={meta.icon}>
            {meta.label}
          </StatusText>
          <span className="text-ink-3">
            {" "}
            · updated {shortDate(med.updated)}
          </span>
        </p>
      </header>

      <div className="space-y-8">
        <div className="space-y-6">
          {isConflict && <DiscrepancyPanel med={med} />}

          {med.verification === "incomplete" && (
            <Callout
              tone="neutral"
              title="This information may be incomplete or outdated"
              actions={
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={visitQuestions.includes(albuterolQuestion)}
                    icon={<NotebookPen className="size-4" aria-hidden />}
                    onClick={() => {
                      actions.updateAppointment("appt-raman-nov3", (a) => ({
                        ...a,
                        questions: [...a.questions, albuterolQuestion],
                      }));
                      toast({
                        message:
                          "Added to your questions for Dr. Raman on Nov 3.",
                      });
                    }}
                  >
                    {visitQuestions.includes(albuterolQuestion)
                      ? "Added to Nov 3 questions"
                      : "Ask at my Nov 3 visit"}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<MessageSquare className="size-4" aria-hidden />}
                    onClick={() => setAskOpen(true)}
                  >
                    Ask Northstar to update
                  </Button>
                </>
              }
            >
              {med.incompleteReason}
            </Callout>
          )}

          {med.status === "discontinued" && med.discontinued && (
            <Callout
              tone="neutral"
              title={`Stopped on ${fullDate(med.discontinued.on)}`}
            >
              Stopped by {med.discontinued.by}. {med.discontinued.reason}
            </Callout>
          )}
        </div>

        <div className="divide-y divide-line border-y border-line">
          <Disclosure
            title="Sources"
            meta={med.sources
              .map((x) => orgById(x.orgId)?.shortName)
              .join(", ")}
          >
            <ul className="divide-y divide-line">
              {med.sources.map((src) => (
                <SourceCard
                  key={src.id}
                  source={src}
                  differs={isConflict && doses.size > 1}
                />
              ))}
            </ul>
          </Disclosure>

          {med.refill && (
            <Disclosure title="Refills" meta={`${med.refill.refillsLeft} left`}>
              <DataList
                items={[
                  { label: "Pharmacy", value: med.refill.pharmacy },
                  {
                    label: "Rx number",
                    value: <span className="tnum">{med.refill.rxNumber}</span>,
                  },
                  {
                    label: "Last filled",
                    value: shortDate(med.refill.lastFilled),
                    hint: med.refill.quantity,
                  },
                  { label: "Refills left", value: med.refill.refillsLeft },
                  {
                    label: "Next refill",
                    value: `Around ${shortDate(med.refill.nextRefill)}`,
                  },
                ]}
              />
            </Disclosure>
          )}

          <Disclosure title="Prescriber" meta={med.prescriber}>
            <div className="flex items-center gap-3">
              <OrgMark orgId={med.orgId} />
              <div className="min-w-0">
                <p className="font-medium text-ink">{med.prescriber}</p>
                <p className="text-sm text-ink-3">
                  {med.prescriberRole} · {org?.name}
                </p>
              </div>
            </div>
            {org?.phone && (
              <ButtonLink
                href={`tel:${org.phone.replace(/\D/g, "")}`}
                variant="secondary"
                block
                className="mt-3"
                icon={<Phone className="size-4" aria-hidden />}
              >
                Call {org.phone}
              </ButtonLink>
            )}
          </Disclosure>

          <Disclosure title="History">
            <ol>
              {med.history.map((h, i) => (
                <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < med.history.length - 1 && (
                    <span
                      className="absolute left-[5px] top-4 h-full w-px bg-line"
                      aria-hidden
                    />
                  )}
                  <span
                    className="relative mt-1.5 size-[11px] shrink-0 rounded-full border-2 border-ink-3 bg-surface"
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink-3">
                      {shortDate(h.date)}
                    </p>
                    <p className="text-sm text-ink">{h.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Disclosure>
        </div>
      </div>

      <MessageDialog
        open={askOpen}
        onClose={() => setAskOpen(false)}
        orgId="northstar"
        to="Dr. Priya Raman’s care team · Northstar"
        subject={`Please review ${med.name} on my medication list`}
        body={`Hi Dr. Raman's team,\n\nMy medication list shows ${med.name} (${med.dosage}), last updated ${fullDate(med.updated)}. Could you confirm whether this is still current and whether I need a new prescription?\n\nThank you,\nAlex Morgan`}
        onSent={() => {
          setAskOpen(false);
          toast({
            message:
              "Message sent to Northstar. Replies will appear in your Northstar portal.",
          });
        }}
      />
    </Page>
  );
}

function SourceCard({
  source,
  differs,
}: {
  source: MedSource;
  differs: boolean;
}) {
  const org = orgById(source.orgId);
  return (
    <li className="py-4 first:pt-0">
      <div className="flex items-start gap-3">
        <OrgMark orgId={source.orgId} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h3 className="font-medium text-ink">
              {org?.shortName} · {source.label}
            </h3>
            <span
              className={cx(
                "tnum font-medium",
                differs ? "text-warn" : "text-ink",
              )}
            >
              {source.dose}
            </span>
          </div>
          <p className="text-sm text-ink-3">
            {source.via === "connected" ? source.author : "Entered by you"} ·{" "}
            {shortDate(source.updated)}
          </p>
          <p className="mt-1.5 text-sm text-ink-2">“{source.instruction}”</p>
          <div className="mt-2">
            <OriginalRecord text={source.original} />
          </div>
        </div>
      </div>
    </li>
  );
}
