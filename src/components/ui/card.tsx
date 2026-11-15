import { ChevronRight, type LucideIcon } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../lib/format";
import type { Tone } from "../../lib/types";
import { toneText } from "./status";

/** A bordered container for self-contained objects (a calendar, a document). Page sections use `Section`. */
export function Card({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx(
        "rounded-xl border border-line bg-surface shadow-card",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Section({
  title,
  id,
  action,
  children,
  className,
}: {
  title: ReactNode;
  id: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section aria-labelledby={id} className={className}>
      <div className="flex min-h-11 items-center justify-between gap-3 border-b border-line pb-2">
        <h2 id={id} className="scroll-mt-24 text-lg font-semibold text-ink">
          {title}
        </h2>
        {action && <div className="-mr-2 shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  );
}

/** Hides the dividers touching a hovered row so its rounded highlight reads cleanly. */
export const rowItem =
  "transition-[border-color] duration-150 hover:border-transparent [&:has(+li:hover)]:border-transparent";

export function List({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <ul className={cx("divide-y divide-line", className)}>{children}</ul>;
}

/** A tappable row: name on the left, value or status on the right. Status notes carry an icon so they never rely on color alone. */
export function ListRow({
  href,
  onOpen,
  leading,
  title,
  sub,
  value,
  note,
  tone = "neutral",
  icon: Icon,
}: {
  href: string;
  onOpen?: () => void;
  leading?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  value?: ReactNode;
  note?: ReactNode;
  tone?: Tone;
  icon?: LucideIcon;
}) {
  return (
    <li className={rowItem}>
      <a
        href={href}
        onClick={
          onOpen
            ? (e) => {
                e.preventDefault();
                onOpen();
              }
            : undefined
        }
        className="-mx-3 flex min-h-16 items-center gap-3 rounded-lg px-3 py-3 transition-colors duration-150 hover:bg-sunken"
      >
        {leading}
        <span className="min-w-0 flex-1">
          <span className="block font-medium leading-snug text-ink">
            {title}
          </span>
          {sub && (
            <span className="block truncate text-sm text-ink-3">{sub}</span>
          )}
        </span>
        {(value || note) && (
          <span className="flex max-w-[55%] shrink-0 flex-col items-end text-right">
            {value && (
              <span className="tnum font-medium text-ink">{value}</span>
            )}
            {note && (
              <span
                className={cx(
                  "inline-flex items-baseline gap-1 [&>svg]:self-center text-sm",
                  Icon ? cx("font-medium", toneText[tone]) : "text-ink-3",
                )}
              >
                {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
                {note}
              </span>
            )}
          </span>
        )}
      </a>
    </li>
  );
}

/** "See all ›" link for a Section's action slot. */
export function HeaderLink({
  href,
  children = "See all",
  label,
}: {
  href: string;
  children?: ReactNode;
  label?: string;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      className="inline-flex min-h-11 items-center gap-0.5 rounded-lg px-2 text-sm font-medium text-accent hover:bg-sunken"
    >
      {children}
      <ChevronRight className="size-4" aria-hidden />
    </a>
  );
}
