import {
  Bell,
  CalendarDays,
  Link2,
  Settings,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { plural } from "../../lib/format";
import { connectionSummary, upcomingAppointments } from "../../lib/selectors";
import { useAppState } from "../../lib/store";
import { List, ListRow } from "../ui/card";
import { Page, PageHeader } from "../ui/misc";

export function MoreScreen() {
  const s = useAppState();
  const unread = s.notifications.filter((n) => !n.read).length;
  const conn = connectionSummary(s);
  const upcoming = upcomingAppointments(s).length;
  const items: {
    href: string;
    icon: LucideIcon;
    label: string;
    detail: string;
    warn?: string;
  }[] = [
    {
      href: "/appointments",
      icon: CalendarDays,
      label: "Appointments",
      detail: plural(upcoming, "upcoming visit"),
    },
    {
      href: "/connections",
      icon: Link2,
      label: "Connections",
      detail: `${plural(conn.count, "account")} connected`,
      warn: conn.issues.length
        ? `${conn.issues.length} needs attention`
        : undefined,
    },
    {
      href: "/notifications",
      icon: Bell,
      label: "Notifications",
      detail: unread ? `${unread} unread` : "All caught up",
    },
    {
      href: "/settings",
      icon: Settings,
      label: "Settings",
      detail: "Profile, display, privacy",
    },
  ];
  return (
    <Page>
      <PageHeader title="More" />
      <nav aria-label="More">
        <List className="border-t border-line">
          {items.map(({ href, icon: Icon, label, detail, warn }) => (
            <ListRow
              key={href}
              href={href}
              leading={
                <span
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-sunken text-ink-2"
                  aria-hidden
                >
                  <Icon className="size-[1.125rem]" />
                </span>
              }
              title={label}
              sub={detail}
              note={warn}
              tone="warn"
              icon={warn ? TriangleAlert : undefined}
            />
          ))}
        </List>
      </nav>
    </Page>
  );
}
