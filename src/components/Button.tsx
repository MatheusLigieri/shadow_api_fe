import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";

const buttonClassName =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-cyan-200/20 bg-cyan-200 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-2   focus-visible:outline-cyan-200 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-cyan-200";

  const secondaryClassName =
    "inline-flex min-h-11 items-center justify-center rounded-lg border border-white/15 bg-transparent px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-not-allowed disabled:opacity-60";

  interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    to?: never;
    variant?: "primary" | "secondary";
  }

  interface ButtonLinkProps {
    children: ReactNode;
    to: string;
    variant?: "primary" | "secondary";
  }

export function Button(props: ButtonProps | ButtonLinkProps) {
  if (typeof props.to === "string") {
    return (
      <Link
        className={
          props.variant === "secondary" ? secondaryClassName : buttonClassName
        }
        to={props.to}
      >
        {props.children}
      </Link>
    );
  }

  const { children, className, variant, ...buttonProps } = props;

  return (
    <button
      className={`${variant === "secondary" ? secondaryClassName : buttonClassName} ${className ?? ""}`}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
