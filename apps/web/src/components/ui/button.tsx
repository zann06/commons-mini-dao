import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg" | "icon";

/**
 * Print-theme buttons.
 *
 * The outline and the hatch shadow are pseudo-elements defined in globals.css
 * (`.btn-print*`) because they need to sit behind the label and carry an SVG
 * filter. Everything here only picks a variant and a size.
 */
const base =
  "btn-print focus-visible:outline-none focus-visible:ring-0 disabled:pointer-events-none disabled:opacity-40";

const variants: Record<Variant, string> = {
  primary: "btn-print-primary",
  secondary: "",
  ghost: "btn-print-ghost",
  danger: "btn-print-danger",
  // `outline` used to be the violet-tinted variant; on paper it reads as a
  // secondary button with green ink.
  outline: "text-primary",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-sm",
  icon: "h-9 w-9",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
} = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", loading, icon, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={buttonClasses({ variant, size, className })}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
});

export function ButtonLink({
  href,
  children,
  className,
  variant = "primary",
  size = "md",
  icon,
  external,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  external?: boolean;
}) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className={buttonClasses({ variant, size, className })}
      >
        {icon}
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={buttonClasses({ variant, size, className })}>
      {icon}
      {children}
    </Link>
  );
}
