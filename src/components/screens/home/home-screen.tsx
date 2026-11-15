import { ChevronRight, Clock, TriangleAlert } from "lucide-react";
import { medications } from "../../../data/medications";
import { orgById } from "../../../data/organizations";
import { DEMO_NOW } from "../../../data/patient";
import {
  greeting,
  money,
  plural,
  relativeDay,
  shortDate,
  shortWeekdayDate,
  time,
  weekdayDate,
} from "../../../lib/format";
import {
  actionItems,
  allRecords,
  billingSummary,
  connectionSummary,
  medDisplayState,
  upcomingAppointments,
} from "../../../lib/selectors";
import { useAppState } from "../../../lib/store";
import { ButtonLink } from "../../ui/button";
import { HeaderLink, List, ListRow, Section } from "../../ui/card";
import { HeroNumber, Page } from "../../ui/misc";
import { Callout, toneIcons } from "../../ui/status";
import { medStatusMeta } from "../medications/med-status";
import { recordStatus } from "../records/record-parts";

const featuredResults = ["lab-lipid-oct14", "lab-a1c-oct14", "proc-holter"];

export function HomeScreen() {
  const s = useAppState();
  const conn = connectionSummary(s);
  const conflict = medications.find(
    (m) => m.status === "active" && medDisplayState(m, s) === "conflict",
  );

  return (
    <Page wide>
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          {greeting()}, {s.profile.preferredName}
        </h1>
        <p className="mt-1 text-sm text-ink-3">
          {weekdayDate(DEMO_NOW)} ·{" "}
          <a href="/connections" className="hover:text-ink">
            {plural(conn.count, "account")}
          </a>
          {conn.issues.length > 0 && (
            <>
              {" · "}
              <a
                href="/connections"
                className="inline-flex items-baseline gap-1 [&>svg]:self-center font-medium text-warn hover:underline"
              >
                <TriangleAlert className="size-3.5" aria-hidden />
                {conn.issues.length} needs attention
              </a>
            </>
          )}
        </p>
      </header>

      {conflict && (
        <Callout
          tone="warn"
          headingLevel={2}
          className="mb-10"
          title="Your medication instructions don't match."
          actions={
            <ButtonLink
              href={`/medications?id=${conflict.id}`}
              variant="primary"
              size="sm"
            >
              Review discrepancy
            </ButtonLink>
          }
        >
          Your records list two different doses of metoprolol. Don’t change
          anything until your care team confirms.
        </Callout>
      )}

      <div className="grid grid-cols-1 gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-12">
          <AmountDue />
          <ToDo />
          <ComingUp />
        </div>
        <div className="space-y-12">
          <Medications />
          <RecentResults />
        </div>
      </div>
    </Page>
  );
}

function AmountDue() {
  const s = useAppState();
  const b = billingSummary(s);
  const onHold = [
    b.review.length && `${money(b.reviewTotal)} under review`,
    b.disputed.length && `${money(b.disputedTotal)} disputed`,
  ].filter(Boolean);

  return (
    <section aria-label="Amount due">
      <a href="/billing" className="group block">
        <HeroNumber label="Amount due" value={money(b.dueTotal)}>
          <span className="inline-flex items-baseline gap-1 [&>svg]:self-center font-medium group-hover:text-ink">
            {b.due.length
              ? `${plural(b.due.length, "bill")} · next due ${shortDate(b.due[0].bill!.dueDate)}`
              : "Nothing due right now"}
            <ChevronRight className="size-4" aria-hidden />
          </span>
        </HeroNumber>
      </a>
      {onHold.length > 0 && (
        <p className="mt-1 text-sm text-ink-3">
          Not counted yet: {onHold.join(", ")}
        </p>
      )}
    </section>
  );
}

function ToDo() {
  const items = actionItems(useAppState());
  return (
    <Section id="home-todo" title="To do">
      {items.length === 0 ? (
        <p className="py-4 text-sm text-ink-3">You’re all caught up.</p>
      ) : (
        <List>
          {items.map((item) => (
            <ListRow
              key={item.id}
              href={item.href}
              title={
                <>
                  {item.urgent && (
                    <span className="sr-only">Needs attention: </span>
                  )}
                  {item.title}
                </>
              }
              sub={item.detail}
              note={item.when}
              tone={item.urgent ? "warn" : "neutral"}
              icon={item.when ? Clock : undefined}
            />
          ))}
        </List>
      )}
    </Section>
  );
}

function ComingUp() {
  const upcoming = upcomingAppointments(useAppState()).slice(0, 2);
  return (
    <Section
      id="home-upcoming"
      title="Coming up"
      action={<HeaderLink href="/appointments" label="See all appointments" />}
    >
      {upcoming.length === 0 ? (
        <p className="py-4 text-sm text-ink-3">Nothing scheduled.</p>
      ) : (
        <List>
          {upcoming.map((a) => (
            <ListRow
              key={a.id}
              href={`/appointments?id=${a.id}`}
              title={a.title}
              sub={
                a.mode === "telehealth"
                  ? "Video visit"
                  : orgById(a.orgId!)?.shortName
              }
              value={shortWeekdayDate(a.start!)}
              note={time(a.start!)}
            />
          ))}
        </List>
      )}
    </Section>
  );
}

function Medications() {
  const s = useAppState();
  return (
    <Section
      id="home-meds"
      title="Medications"
      action={<HeaderLink href="/medications" label="See all medications" />}
    >
      <List>
        {medications
          .filter((m) => m.status === "active")
          .map((m) => {
            const state = medDisplayState(m, s);
            const meta = medStatusMeta[state];
            const flagged =
              state === "conflict" ||
              state === "contacted" ||
              state === "incomplete";
            const [dose, schedule] = (m.dosage ?? "").split(" · ");
            return (
              <ListRow
                key={m.id}
                href={`/medications?id=${m.id}`}
                title={m.name.split(" ")[0]}
                value={flagged ? undefined : dose}
                note={flagged ? meta.label : schedule}
                tone={flagged ? meta.tone : "neutral"}
                icon={flagged ? meta.icon : undefined}
              />
            );
          })}
      </List>
    </Section>
  );
}

function RecentResults() {
  const records = allRecords(useAppState());
  const updates = featuredResults
    .map((id) => records.find((r) => r.id === id))
    .filter((r) => r !== undefined);
  return (
    <Section
      id="home-results"
      title="Recent results"
      action={<HeaderLink href="/records" label="See all health records" />}
    >
      <List>
        {updates.map((r) => {
          const st = recordStatus(r);
          return (
            <ListRow
              key={r.id}
              href={`/records?id=${r.id}`}
              title={r.title}
              sub={relativeDay(r.date)}
              note={st?.label}
              tone={st?.tone}
              icon={st ? (st.icon ?? toneIcons[st.tone]) : undefined}
            />
          );
        })}
      </List>
    </Section>
  );
}
