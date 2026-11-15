import { LoaderCircle } from "lucide-react";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import { cx } from "../../lib/format";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "link";
type Size = "sm" | "md";

const base =
  "inline-flex min-h-11 select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-canvas hover:bg-ink/85",
  secondary:
    "border border-line bg-surface text-ink shadow-card hover:bg-sunken",
  ghost: "text-ink-2 hover:bg-sunken hover:text-ink",
  danger:
    "border border-line bg-surface text-danger shadow-card hover:bg-danger-soft",
  link: "text-accent hover:underline underline-offset-4",
};

const sizes: Record<Size, string> = {
  sm: "px-3 text-sm",
  md: "px-4 text-sm",
};

interface Common {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  icon?: ReactNode;
}

const buttonClass = ({ variant = "secondary", size = "md", block }: Common) =>
  cx(
    base,
    variants[variant],
    variant === "link" ? "-mx-1 px-1" : sizes[size],
    block && "w-full",
  );

export function Button({
  variant,
  size,
  block,
  icon,
  loading,
  className,
  children,
  type = "button",
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      type={type}
      className={cx(buttonClass({ variant, size, block }), className)}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
      ) : (
        icon
      )}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  block,
  icon,
  className,
  children,
  ...rest
}: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      className={cx(buttonClass({ variant, size, block }), className)}
      {...rest}
    >
      {icon}
      {children}
    </a>
  );
}
