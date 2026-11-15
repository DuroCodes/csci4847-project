import { ArrowLeft, ChevronDown, LoaderCircle } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { orgById } from "../../data/organizations";
import { cx } from "../../lib/format";

/** Content width: one readable column, or two columns for dashboards. */
export function Page({
  wide,
  children,
}: {
  wide?: boolean;
  children: ReactNode;
}) {
  return <div className={wide ? "max-w-5xl" : "max-w-2xl"}>{children}</div>;
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          {title}
        </h1>
        {description && (
          <div className="mt-1 text-sm text-ink-3">{description}</div>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
      )}
    </header>
  );
}

/** The single headline number a screen leads with. */
export function HeroNumber({
  label,
  value,
  children,
}: {
  label?: ReactNode;
  value: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div>
      {label && <p className="text-sm font-medium text-ink-3">{label}</p>}
      <p className="tnum mt-1 text-5xl font-semibold leading-none tracking-tight text-ink">
        {value}
      </p>
      {children && (
        <div className="mt-3 space-y-1 text-sm text-ink-2">{children}</div>
      )}
    </div>
  );
}

export function BackLink({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-ml-2 mb-4 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-ink-3 hover:bg-sunken hover:text-ink"
    >
      <ArrowLeft className="size-4" aria-hidden />
      {children}
    </button>
  );
}

/** A tap-to-open row for secondary detail. Stack several inside `divide-y` with top and bottom borders. */
export function Disclosure({
  title,
  meta,
  children,
  defaultOpen,
}: {
  title: ReactNode;
  meta?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details className="group" open={defaultOpen}>
      <summary className="flex min-h-14 items-center justify-between gap-3 font-medium text-ink">
        <span>{title}</span>
        <span className="flex min-w-0 items-center gap-2 text-sm font-normal text-ink-3">
          <span className="truncate">{meta}</span>
          <ChevronDown
            className="size-4 shrink-0 transition-transform group-open:rotate-180"
            aria-hidden
          />
        </span>
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  );
}

export function OrgMark({
  orgId,
  size = "md",
  name,
}: {
  orgId?: string;
  size?: "sm" | "md" | "lg";
  name?: string;
}) {
  const org = orgId ? orgById(orgId) : undefined;
  const initials =
    org?.initials ??
    (name ?? "?")
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  return (
    <span
      aria-hidden
      className={cx(
        "org-tint inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        size === "sm" && "size-7 text-xs",
        size === "md" && "size-10 text-sm",
        size === "lg" && "size-14 text-base",
      )}
      style={{ "--hue": org?.hue ?? 286 } as CSSProperties}
    >
      {initials}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      {icon && (
        <div className="mb-3 text-ink-3" aria-hidden>
          {icon}
        </div>
      )}
      <p className="font-medium text-ink">{title}</p>
      {children && (
        <p className="mt-1 max-w-sm text-sm text-ink-3">{children}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Spinner({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-baseline gap-2 [&>svg]:self-center text-ink-2",
        className,
      )}
    >
      <LoaderCircle className="size-5 animate-spin" aria-hidden />
      {label && <span>{label}</span>}
    </span>
  );
}

/** Label/value rows. */
export function DataList({
  items,
  className,
}: {
  items: { label: ReactNode; value: ReactNode; hint?: ReactNode }[];
  className?: string;
}) {
  return (
    <dl className={cx("divide-y divide-line text-sm", className)}>
      {items.map((it, i) => (
        <div
          key={i}
          className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
        >
          <dt className="text-ink-3">{it.label}</dt>
          <dd className="font-medium text-ink sm:text-right">
            {it.value}
            {it.hint && (
              <span className="block font-normal text-ink-3">{it.hint}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The source document exactly as received. */
export function OriginalRecord({ text }: { text: string }) {
  return (
    <div className="rounded-lg bg-sunken p-3">
      <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink">
        {text}
      </pre>
      <p className="mt-2 text-xs text-ink-3">
        Shown as received from the source.
      </p>
    </div>
  );
}
