import {
  Bell,
  CalendarDays,
  ClipboardList,
  Ellipsis,
  House,
  Link2,
  Pill,
  Receipt,
  Settings,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cx, plural } from "../../lib/format";
import { connectionSummary } from "../../lib/selectors";
import { useAppState } from "../../lib/store";
import type { ScreenId } from "../../lib/types";
import { Logo } from "./logo";
import { ProfileMenu } from "./profile-menu";
import { SignedOut } from "./signed-out";

interface NavItem {
  id: ScreenId;
  label: string;
  short?: string;
  href: string;
  icon: LucideIcon;
}

const sidebarNav: NavItem[] = [
  { id: "home", label: "Home", href: "/", icon: House },
  {
    id: "appointments",
    label: "Appointments",
    href: "/appointments",
    icon: CalendarDays,
  },
  { id: "medications", label: "Medications", href: "/medications", icon: Pill },
  {
    id: "records",
    label: "Health records",
    href: "/records",
    icon: ClipboardList,
  },
  {
    id: "billing",
    label: "Billing & insurance",
    href: "/billing",
    icon: Receipt,
  },
  {
    id: "connections",
    label: "Connections",
    href: "/connections",
    icon: Link2,
  },
];

const bottomNav: NavItem[] = [
  { id: "home", label: "Home", href: "/", icon: House },
  { id: "records", label: "Records", href: "/records", icon: ClipboardList },
  { id: "medications", label: "Medications", href: "/medications", icon: Pill },
  { id: "billing", label: "Billing", href: "/billing", icon: Receipt },
  { id: "more", label: "More", href: "/more", icon: Ellipsis },
];

const moreScreens: ScreenId[] = [
  "more",
  "appointments",
  "connections",
  "notifications",
  "settings",
];

function Brand() {
  return (
    <a
      href="/"
      className="inline-flex min-h-11 items-center gap-2.5 rounded-lg pr-2"
    >
      <Logo className="size-6" />
      <span className="text-lg font-semibold leading-none tracking-tight text-ink">
        Tessera
      </span>
    </a>
  );
}

const usePreferenceAttributes = () => {
  const { prefs } = useAppState();
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.text = prefs.textSize;
    root.dataset.motion = prefs.reduceMotion ? "reduce" : "auto";
    root.dataset.contrast = prefs.highContrast ? "more" : "normal";
    root.dataset.theme = prefs.theme;
  }, [prefs.textSize, prefs.reduceMotion, prefs.highContrast, prefs.theme]);
};

export function AppShell({
  screen,
  children,
}: {
  screen: ScreenId;
  children: ReactNode;
}) {
  const s = useAppState();
  usePreferenceAttributes();
  const conn = connectionSummary(s);

  if (!s.signedIn) return <SignedOut />;

  return (
    <ShellFrame
      screen={screen}
      unread={s.notifications.filter((n) => !n.read).length}
      profile={(placement) => <ProfileMenu placement={placement} />}
      accounts={
        <a
          href="/connections"
          className="block rounded-lg px-2.5 py-2 text-sm hover:bg-sunken"
        >
          <span className="block font-medium text-ink">
            {plural(conn.count, "account")} connected
          </span>
          {conn.issues.length > 0 ? (
            <span className="mt-0.5 inline-flex items-baseline gap-1 [&>svg]:self-center text-warn">
              <TriangleAlert className="size-3.5" aria-hidden />{" "}
              {conn.issues.length} need{conn.issues.length === 1 ? "s" : ""}{" "}
              attention
            </span>
          ) : (
            <span className="text-ink-3">All syncing normally</span>
          )}
        </a>
      }
    >
      {children}
    </ShellFrame>
  );
}

/**
 * Server-rendered stand-in shown until the app mounts, so a full page load paints the shell
 * immediately. Anything that depends on saved state is left as a same-size placeholder.
 */
export function StaticShell({ screen }: { screen: ScreenId }) {
  return (
    <ShellFrame
      screen={screen}
      profile={(placement) => (
        <div
          className={cx(
            "flex min-h-11 items-center",
            placement === "up" ? "px-2 py-1.5" : "px-1",
          )}
        >
          <span className="size-9 rounded-full bg-sunken" />
        </div>
      )}
      accounts={<div className="h-14" />}
    />
  );
}

interface ShellFrameProps {
  screen: ScreenId;
  unread?: number;
  accounts: ReactNode;
  profile: (placement: "up" | "down") => ReactNode;
  children?: ReactNode;
}

function ShellFrame({
  screen,
  unread = 0,
  accounts,
  profile,
  children,
}: ShellFrameProps) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-ink px-4 py-3 font-medium text-canvas focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to main content
      </a>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-canvas px-3 py-4 lg:flex">
        <div className="px-2">
          <Brand />
        </div>
        <nav aria-label="Main" className="mt-6 flex-1 overflow-y-auto">
          <ul className="space-y-0.5">
            {sidebarNav.map((item) => (
              <li key={item.id}>
                <SidebarLink item={item} active={screen === item.id} />
              </li>
            ))}
          </ul>
          <div className="my-4 border-t border-line" />
          <ul className="space-y-0.5">
            <li>
              <SidebarLink
                item={{
                  id: "notifications",
                  label: "Notifications",
                  href: "/notifications",
                  icon: Bell,
                }}
                active={screen === "notifications"}
                count={unread}
                countLabel="unread"
              />
            </li>
            <li>
              <SidebarLink
                item={{
                  id: "settings",
                  label: "Settings",
                  href: "/settings",
                  icon: Settings,
                }}
                active={screen === "settings"}
              />
            </li>
          </ul>
        </nav>
        <div className="space-y-3 border-t border-line pt-3">
          {accounts}
          {profile("up")}
        </div>
      </aside>

      <div className="min-w-0">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-line bg-canvas/80 px-3 backdrop-blur-md lg:hidden">
          <Brand />
          <div className="flex items-center gap-1">
            <a
              href="/notifications"
              className="relative inline-flex size-11 items-center justify-center rounded-lg text-ink-2 hover:bg-sunken hover:text-ink"
              aria-label={
                unread ? `Notifications, ${unread} unread` : "Notifications"
              }
              aria-current={screen === "notifications" ? "page" : undefined}
            >
              <Bell className="size-[1.375rem]" aria-hidden />
              {unread > 0 && (
                <span className="tnum absolute right-1 top-1 flex min-w-5 items-center justify-center rounded-full border-2 border-canvas bg-danger px-1 text-[0.625rem] font-medium leading-4 text-canvas">
                  {unread}
                </span>
              )}
            </a>
            {profile("down")}
          </div>
        </header>

        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-5xl px-4 pb-32 pt-6 outline-none sm:px-6 lg:px-10 lg:pb-16 lg:pt-10"
        >
          {children && (
            <>
              {children}
              <p className="mt-16 max-w-2xl text-xs text-ink-3">
                Tessera is a prototype. All people, organizations, and records
                are fictional.
              </p>
            </>
          )}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Main"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-canvas/80 backdrop-blur-md lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {bottomNav.map((item) => {
            const active =
              item.id === "more"
                ? moreScreens.includes(screen)
                : screen === item.id;
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "flex min-h-[3.75rem] flex-col items-center justify-center gap-1 px-1 text-[0.6875rem] font-medium leading-none",
                    active ? "text-ink" : "text-ink-3 hover:text-ink",
                  )}
                >
                  <Icon
                    className="size-6"
                    strokeWidth={active ? 2.25 : 1.75}
                    aria-hidden
                  />
                  <span>{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function SidebarLink({
  item,
  active,
  count,
  countLabel,
}: {
  item: NavItem;
  active: boolean;
  count?: number;
  countLabel?: string;
}) {
  const Icon = item.icon;
  return (
    <a
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex min-h-11 items-center gap-3 rounded-lg px-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-sunken text-ink"
          : "text-ink-2 hover:bg-sunken hover:text-ink",
      )}
    >
      <Icon
        className="size-[1.125rem] shrink-0"
        strokeWidth={active ? 2.25 : 1.75}
        aria-hidden
      />
      <span className="flex-1 truncate">{item.label}</span>
      {!!count && (
        <span className="tnum text-xs text-ink-3">
          {count}
          <span className="sr-only"> {countLabel}</span>
        </span>
      )}
    </a>
  );
}
