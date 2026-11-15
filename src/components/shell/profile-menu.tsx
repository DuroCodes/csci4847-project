import {
  Bell,
  ChevronDown,
  Link2,
  LogOut,
  Settings,
  UserRound,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cx } from "../../lib/format";
import { actions, useAppState } from "../../lib/store";

export function Avatar({ size = "md" }: { size?: "md" | "lg" }) {
  const { profile } = useAppState();
  const initials =
    `${profile.preferredName[0] ?? profile.firstName[0]}${profile.lastName[0]}`.toUpperCase();
  return (
    <span
      aria-hidden
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-ink font-medium text-canvas",
        size === "md" ? "size-9 text-sm" : "size-14 text-lg",
      )}
    >
      {initials}
    </span>
  );
}

/** Disclosure-style menu: a button that reveals a short list of links. */
export function ProfileMenu({ placement }: { placement: "up" | "down" }) {
  const { profile } = useAppState();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const close = () => setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    document.addEventListener("astro:before-swap", close);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("astro:before-swap", close);
    };
  }, [open]);

  const name = `${profile.preferredName} ${profile.lastName}`;

  return (
    <div
      ref={wrapRef}
      className="relative"
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={cx(
          "flex min-h-11 items-center gap-2.5 rounded-lg",
          placement === "up"
            ? "w-full px-2 py-1.5 text-left hover:bg-sunken"
            : "px-1 hover:bg-sunken",
        )}
      >
        <Avatar />
        {placement === "up" ? (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-ink">
                {name}
              </span>
              <span className="block text-sm text-ink-3">
                Profile & settings
              </span>
            </span>
            <ChevronDown
              className={cx(
                "size-4 text-ink-3 transition-transform",
                open ? "" : "rotate-180",
              )}
              aria-hidden
            />
          </>
        ) : (
          <span className="sr-only">Account menu for {name}</span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          className={cx(
            "absolute z-40 w-72 animate-rise-in rounded-xl border border-line bg-surface p-1.5 shadow-pop",
            placement === "down"
              ? "right-0 top-full mt-2"
              : "bottom-full left-0 mb-2",
          )}
        >
          <div className="flex items-center gap-3 px-3 pb-3 pt-2">
            <Avatar />
            <div className="min-w-0">
              <p className="truncate font-medium text-ink">{name}</p>
              <p className="truncate text-sm text-ink-3">{profile.email}</p>
            </div>
          </div>
          <ul className="border-t border-line pt-1.5">
            <MenuLink
              href="/settings#profile"
              icon={<UserRound className="size-4" />}
            >
              Profile
            </MenuLink>
            <MenuLink href="/notifications" icon={<Bell className="size-4" />}>
              Notifications
            </MenuLink>
            <MenuLink href="/connections" icon={<Link2 className="size-4" />}>
              Connected accounts
            </MenuLink>
            <MenuLink href="/settings" icon={<Settings className="size-4" />}>
              Settings
            </MenuLink>
            <li>
              <button
                type="button"
                onClick={() => actions.signOut()}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-ink-2 hover:bg-sunken hover:text-ink"
              >
                <LogOut className="size-4" aria-hidden />
                Sign out
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}

function MenuLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li>
      <a
        href={href}
        className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink-2 hover:bg-sunken hover:text-ink"
      >
        <span aria-hidden className="text-ink-3">
          {icon}
        </span>
        {children}
      </a>
    </li>
  );
}
