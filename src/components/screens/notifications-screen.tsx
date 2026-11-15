import { Bell, CheckCheck } from "lucide-react";
import { cx, relativeDay } from "../../lib/format";
import { allCases, caseStatus } from "../../lib/selectors";
import { actions, useAppState, type AppState } from "../../lib/store";
import type { AppNotification } from "../../lib/types";
import { Button } from "../ui/button";
import { List, rowItem, Section } from "../ui/card";
import { EmptyState, Page, PageHeader } from "../ui/misc";
import { StatusText } from "../ui/status";

const isResolved = (n: AppNotification, s: AppState) => {
  if (n.id === "n-med")
    return (
      (s.discrepancies.metoprolol?.status ?? "needs-review") !== "needs-review"
    );
  if (n.id === "n-conn")
    return (
      s.connections.find((c) => c.orgId === "horizon")?.status === "connected"
    );
  if (n.id === "n-claim") {
    const c = allCases(s).find((x) => x.id === "case-echo");
    return !!c && caseStatus(c) !== "needs-review";
  }
  return false;
};

export function NotificationsScreen() {
  const s = useAppState();
  const unread = s.notifications.filter((n) => !n.read).length;
  const list = [...s.notifications].sort(
    (a, b) => +new Date(b.date) - +new Date(a.date),
  );
  const attention = list.filter(
    (n) => n.priority === "attention" && !isResolved(n, s),
  );
  const updates = list.filter((n) => !attention.includes(n));

  return (
    <Page>
      <PageHeader
        title="Notifications"
        description={unread ? `${unread} unread` : "All caught up"}
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={<CheckCheck className="size-4" aria-hidden />}
            disabled={!unread}
            onClick={() => actions.markAllNotificationsRead()}
          >
            Mark all as read
          </Button>
        }
      />

      {list.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-7" />}
          title="You’re all caught up"
        />
      ) : (
        <div className="space-y-12">
          {attention.length > 0 && (
            <Group
              id="notif-attention"
              title="Needs your attention"
              items={attention}
            />
          )}
          {updates.length > 0 && (
            <Group id="notif-updates" title="Updates" items={updates} />
          )}
        </div>
      )}

      <p className="mt-10 text-sm text-ink-3">
        Choose how you’re notified in{" "}
        <a
          href="/settings#notifications"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Settings
        </a>
        .
      </p>
    </Page>
  );
}

function Group({
  id,
  title,
  items,
}: {
  id: string;
  title: string;
  items: AppNotification[];
}) {
  const s = useAppState();
  return (
    <Section id={id} title={title}>
      <List>
        {items.map((n) => (
          <li key={n.id} className={rowItem}>
            <a
              href={n.href}
              onClick={() => actions.markNotification(n.id, true)}
              className="-mx-3 flex gap-3 rounded-lg px-3 py-3.5 transition-colors duration-150 hover:bg-sunken"
            >
              <span
                className={cx(
                  "mt-2 size-2 shrink-0 rounded-full",
                  n.read ? "bg-transparent" : "bg-accent",
                )}
                aria-hidden
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span
                    className={cx(
                      "leading-snug text-ink",
                      n.read ? "font-medium" : "font-semibold",
                    )}
                  >
                    {!n.read && <span className="sr-only">Unread: </span>}
                    {n.title}
                  </span>
                  <span className="shrink-0 text-sm text-ink-3">
                    {relativeDay(n.date)}
                  </span>
                </span>
                <span className="mt-0.5 block text-sm text-ink-3">
                  {n.body}
                </span>
                {isResolved(n, s) && (
                  <StatusText tone="success" className="mt-1">
                    Resolved
                  </StatusText>
                )}
              </span>
            </a>
          </li>
        ))}
      </List>
    </Section>
  );
}
