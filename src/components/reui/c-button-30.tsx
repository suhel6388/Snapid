import * as React from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const landingButtonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--land-btn-radius)] text-sm font-medium whitespace-nowrap outline-none cursor-pointer select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary: "snapid-btn-primary font-semibold",
        secondary: "snapid-btn-secondary border font-semibold",
        ghost: "snapid-btn-ghost font-semibold",
      },
      size: {
        sm: "h-8 px-3 text-xs has-[>svg]:px-2.5",
        default: "h-9 px-4 py-2 has-[>svg]:px-3.5",
        md: "h-10 px-4 has-[>svg]:px-3.5",
        lg: "h-11 px-5 has-[>svg]:px-4",
        xl: "h-12 px-6 has-[>svg]:px-5",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "lg",
    },
  }
);

export interface LandingButtonProps
  extends VariantProps<typeof landingButtonVariants> {
  href?: string;
  external?: boolean;
  className?: string;
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLElement>;
  type?: "button" | "submit" | "reset";
  "aria-label"?: string;
  "aria-expanded"?: boolean;
  title?: string;
}

/**
 * Adapted from @reui/c-button-30 (Large button with icon on the left)
 * strictly for Snapid landing page CTAs and interactive actions.
 */
export function LandingButton({
  href,
  external,
  variant,
  size,
  className,
  children,
  onClick,
  type = "button",
  ...rest
}: LandingButtonProps) {
  const classes = cn(landingButtonVariants({ variant, size, className }));

  if (href) {
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick as React.MouseEventHandler<HTMLAnchorElement>}
          className={classes}
          {...rest}
        >
          {children}
        </a>
      );
    }

    if (href.startsWith("/")) {
      return (
        <Link
          href={href}
          onClick={onClick as React.MouseEventHandler<HTMLAnchorElement>}
          className={classes}
          {...rest}
        >
          {children}
        </Link>
      );
    }

    return (
      <a
        href={href}
        onClick={onClick as React.MouseEventHandler<HTMLAnchorElement>}
        className={classes}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick as React.MouseEventHandler<HTMLButtonElement>}
      className={classes}
      {...rest}
    >
      {children}
    </button>
  );
}

export { landingButtonVariants };
export default LandingButton;
