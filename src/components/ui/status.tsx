import {
  BadgeCheck,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  Info,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "../../lib/format";
import type { Tone } from "../../lib/types";

export const toneIcons: Record<Tone, LucideIcon> = {
  neutral: CircleDashed,
  info: Info,
  success: CircleCheck,
  warn: TriangleAlert,
  danger: CircleAlert,
  accent: BadgeCheck,
};

export const toneText: Record<Tone, string> = {
  neutral: "text-ink-3",
  info: "text-info",
  success: "text-success",
  warn: "text-warn",
  danger: "text-danger",
  accent: "text-accent",
};

const toneSoft: Record<Tone, string> = {
  neutral: "bg-sunken text-ink-2",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  accent: "bg-accent-soft text-accent",
};

/** Inline status: icon + words in the tone's color. Status never relies on color alone. */
export function StatusText({
  tone = "neutral",
  icon,
  children,
  className,
}: {
  tone?: Tone;
  icon?: LucideIcon | null;
  children: ReactNode;
  className?: string;
}) {
  const Icon = icon === undefined ? toneIcons[tone] : icon;
  return (
    <span
      className={cx(
        "inline-flex items-baseline gap-1.5 [&>svg]:self-center text-sm font-medium",
        toneText[tone],
        className,
      )}
    >
      {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
      {children}
    </span>
  );
}

/** Compact pill for status inside dense content such as tables and documents. */
export function StatusBadge({
  tone = "neutral",
  icon: Icon = toneIcons[tone],
  children,
  className,
}: {
  tone?: Tone;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-baseline gap-1 [&>svg]:self-center whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium",
        toneSoft[tone],
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden />
      {children}
    </span>
  );
}

const calloutTones: Record<Tone, string> = {
  neutral: "border-line bg-sunken",
  info: "border-info-line bg-info-soft",
  success: "border-success-line bg-success-soft",
  warn: "border-warn-line bg-warn-soft",
  danger: "border-danger-line bg-danger-soft",
  accent: "border-accent-line bg-accent-soft",
};

export function Callout({
  tone = "info",
  icon: Icon = toneIcons[tone],
  title,
  children,
  actions,
  className,
  headingLevel = 3,
}: {
  tone?: Tone;
  icon?: LucideIcon;
  title?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
  headingLevel?: 2 | 3;
}) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <div
      className={cx(
        "flex gap-3 rounded-xl border p-4",
        calloutTones[tone],
        className,
      )}
    >
      <Icon
        className={cx("mt-0.5 size-5 shrink-0", toneText[tone])}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        {title && <H className="font-semibold text-ink">{title}</H>}
        {children && (
          <div className={cx("text-sm text-ink-2", title ? "mt-1" : undefined)}>
            {children}
          </div>
        )}
        {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}
