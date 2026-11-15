import {
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useMemo, useState } from "react";
import { orgById } from "../../../data/organizations";
import {
  cx,
  dayOfMonth,
  demoNow,
  monthYear,
  shortWeekdayDate,
  time,
  toDate,
} from "../../../lib/format";
import { allAppointments } from "../../../lib/selectors";
import { useAppState } from "../../../lib/store";
import { useQueryParam } from "../../../lib/use-query-param";
import type { Appointment } from "../../../lib/types";
import { Button } from "../../ui/button";
import { Card, List, ListRow, Section } from "../../ui/card";
import { FilterGroup } from "../../ui/fields";
import { EmptyState, Page, PageHeader } from "../../ui/misc";
import { apptStatus } from "./appt-parts";
import { AppointmentDetail } from "./appointment-detail";
import { RequestAppointmentDialog } from "./request-appointment-dialog";

const TZ = "America/New_York";
const ymd = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);

export function AppointmentsScreen() {
  const s = useAppState();
  const [selected, setSelected] = useQueryParam("id");
  const [view, setView] = useState<"list" | "calendar">("list");
  const [requestOpen, setRequestOpen] = useState(false);
  const all = allAppointments(s);

  const appt = selected ? all.find((a) => a.id === selected) : undefined;
  if (appt)
    return <AppointmentDetail appt={appt} onBack={() => setSelected(null)} />;

  const upcoming = all
    .filter((a) => a.kind === "confirmed" && !a.past)
    .sort((a, b) => toDate(a.start!).getTime() - toDate(b.start!).getTime());
  const pending = all.filter((a) => a.kind !== "confirmed");
  const past = all
    .filter((a) => a.past)
    .sort((a, b) => toDate(b.start!).getTime() - toDate(a.start!).getTime());

  const open = (id: string) => setSelected(id);

  return (
    <Page wide>
      <PageHeader
        title="Appointments"
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={<CalendarPlus className="size-4" aria-hidden />}
            onClick={() => setRequestOpen(true)}
          >
            Request a visit
          </Button>
        }
      />

      <FilterGroup
        label="View"
        className="mb-8 lg:hidden"
        value={view}
        onChange={setView}
        options={[
          { value: "list", label: "List" },
          { value: "calendar", label: "Calendar" },
        ]}
      />

      <div className="grid grid-cols-1 gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div
          className={cx(
            "min-w-0 space-y-12",
            view === "calendar" && "hidden lg:block",
          )}
        >
          <Section id="upcoming" title="Upcoming">
            {upcoming.length ? (
              <List>
                {upcoming.map((a) => (
                  <ApptRow key={a.id} appt={a} onOpen={open} />
                ))}
              </List>
            ) : (
              <EmptyState
                icon={<CalendarDays className="size-7" />}
                title="No upcoming appointments"
              />
            )}
          </Section>

          {pending.length > 0 && (
            <Section id="pending" title="Not booked yet">
              <List>
                {pending.map((a) => (
                  <ApptRow key={a.id} appt={a} onOpen={open} />
                ))}
              </List>
            </Section>
          )}

          <Section id="past" title="Past">
            <List>
              {past.map((a) => (
                <ApptRow key={a.id} appt={a} onOpen={open} />
              ))}
            </List>
          </Section>
        </div>

        <div className={cx(view === "list" && "hidden lg:block")}>
          <div className="lg:sticky lg:top-8">
            <MonthCalendar
              appointments={all.filter((a) => a.start)}
              onOpen={open}
            />
          </div>
        </div>
      </div>

      <RequestAppointmentDialog
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
      />
    </Page>
  );
}

function ApptRow({
  appt: a,
  onOpen,
}: {
  appt: Appointment;
  onOpen: (id: string) => void;
}) {
  const s = useAppState();
  const full = apptStatus(a, s.appointments[a.id]);
  const org = a.orgId ? orgById(a.orgId) : undefined;
  const where = a.mode === "telehealth" ? "Video visit" : org?.shortName;
  const status = full.quiet ? null : full;
  return (
    <ListRow
      href={`/appointments?id=${a.id}`}
      onOpen={() => onOpen(a.id)}
      title={a.title}
      sub={a.start ? where : (a.dueLabel ?? where)}
      value={a.start ? shortWeekdayDate(a.start) : undefined}
      note={status ? status.label : a.start ? time(a.start) : undefined}
      tone={status ? status.tone : "neutral"}
      icon={status ? status.icon : undefined}
    />
  );
}

function MonthCalendar({
  appointments,
  onOpen,
}: {
  appointments: Appointment[];
  onOpen: (id: string) => void;
}) {
  const [cursor, setCursor] = useState(() => {
    const [y, m] = ymd(demoNow()).split("-").map(Number);
    return { y, m };
  });
  const [picked, setPicked] = useState<string>(ymd(demoNow()));

  const byDay = useMemo(() => {
    const map: Record<string, Appointment[]> = {};
    appointments.forEach((a) => (map[ymd(toDate(a.start!))] ??= []).push(a));
    return map;
  }, [appointments]);

  const first = new Date(Date.UTC(cursor.y, cursor.m - 1, 1, 16));
  const daysInMonth = new Date(Date.UTC(cursor.y, cursor.m, 0)).getUTCDate();
  const lead = first.getUTCDay();
  const cells: (string | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) =>
        `${cursor.y}-${String(cursor.m).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`,
    ),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7),
  );
  const today = ymd(demoNow());
  const pickedAppts = byDay[picked] ?? [];

  const shift = (delta: number) =>
    setCursor((c) => {
      const m = c.m + delta;
      return m < 1
        ? { y: c.y - 1, m: 12 }
        : m > 12
          ? { y: c.y + 1, m: 1 }
          : { y: c.y, m };
    });

  return (
    <Card className="p-4" aria-labelledby="cal-title">
      <div className="flex items-center justify-between gap-2">
        <h2 id="cal-title" className="font-semibold" aria-live="polite">
          {monthYear(first.toISOString())}
        </h2>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => shift(-1)}
            className="inline-flex size-11 items-center justify-center rounded-lg text-ink-2 hover:bg-sunken"
            aria-label="Previous month"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => shift(1)}
            className="inline-flex size-11 items-center justify-center rounded-lg text-ink-2 hover:bg-sunken"
            aria-label="Next month"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      </div>
      <table className="mt-2 w-full table-fixed border-collapse text-center">
        <thead>
          <tr>
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <th
                key={d}
                scope="col"
                className="pb-1 text-xs font-medium text-ink-3"
              >
                <abbr title={d} className="no-underline">
                  {d[0]}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((w, i) => (
            <tr key={i}>
              {w.map((day, j) => {
                if (!day) return <td key={j} />;
                const list = byDay[day] ?? [];
                const isToday = day === today;
                const isPicked = day === picked;
                const hasConfirmed = list.some(
                  (a) => a.kind === "confirmed" && !a.past,
                );
                const label = `${shortWeekdayDate(day)}${isToday ? ", today" : ""}${list.length ? `, ${list.length} appointment${list.length > 1 ? "s" : ""}` : ""}`;
                return (
                  <td key={j} className="p-0.5">
                    <button
                      type="button"
                      onClick={() => setPicked(day)}
                      aria-pressed={isPicked}
                      aria-label={label}
                      className={cx(
                        "relative mx-auto flex size-11 flex-col items-center justify-center rounded-lg text-sm transition-colors",
                        isPicked
                          ? "bg-ink font-medium text-canvas"
                          : isToday
                            ? "font-semibold text-accent"
                            : "text-ink hover:bg-sunken",
                      )}
                    >
                      <span className="tnum">{dayOfMonth(day)}</span>
                      {list.length > 0 && (
                        <span
                          className={cx(
                            "absolute bottom-1.5 size-1.5 rounded-full",
                            isPicked
                              ? "bg-canvas"
                              : hasConfirmed
                                ? "bg-accent"
                                : "bg-ink-3",
                          )}
                          aria-hidden
                        />
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 border-t border-line pt-3">
        <h3 className="text-sm font-medium text-ink-3">
          {shortWeekdayDate(picked)}
        </h3>
        {pickedAppts.length === 0 ? (
          <p className="mt-1 text-sm text-ink-2">Nothing scheduled.</p>
        ) : (
          <ul className="mt-1 space-y-1">
            {pickedAppts.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => onOpen(a.id)}
                  className="-mx-2 flex min-h-11 w-[calc(100%+1rem)] items-center gap-3 rounded-lg px-2 text-left hover:bg-sunken"
                >
                  <span className="tnum w-16 shrink-0 text-sm font-medium text-ink-2">
                    {time(a.start!)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-ink">
                      {a.title}
                    </span>
                    <span className="block truncate text-sm text-ink-3">
                      {a.past ? "Completed" : orgById(a.orgId!)?.shortName}
                    </span>
                  </span>
                  <ChevronRight className="size-4 text-ink-3" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="mt-3 flex items-center gap-3 text-xs text-ink-3">
        <span className="inline-flex items-baseline gap-1.5 [&>span]:self-center">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden />{" "}
          Upcoming
        </span>
        <span className="inline-flex items-baseline gap-1.5 [&>span]:self-center">
          <span className="size-1.5 rounded-full bg-ink-3" aria-hidden /> Past
        </span>
      </p>
    </Card>
  );
}
