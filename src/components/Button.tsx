import type { ComponentProps, ReactNode } from "react";
import { Link } from "react-router-dom";
import { cx } from "flyer-react";

type Variant = "primary" | "secondary" | "accent" | "danger";
type Size = "md" | "sm";

interface ButtonProps extends ComponentProps<"button"> {
  children: ReactNode;
  to?: never;
  variant?: Variant;
  size?: Size;
}

interface ButtonLinkProps {
  children: ReactNode;
  to: string;
  variant?: Variant;
  size?: Size;
  "aria-label"?: string;
}

function buttonClassName(variant: Variant = "primary", size: Size = "md") {
  return cx(
    "btn",
    variant === "secondary" && "btn--quiet",
    variant === "accent" && "btn--accent",
    variant === "danger" && "btn-danger",
    size === "sm" && "btn--sm",
  );
}

export function Button(props: ButtonProps | ButtonLinkProps) {
  if (typeof props.to === "string") {
    return (
      <Link
        aria-label={props["aria-label"]}
        className={buttonClassName(props.variant, props.size)}
        to={props.to}
      >
        {props.children}
      </Link>
    );
  }

  const { children, className, variant, size, ...buttonProps } = props;

  return (
    <button
      className={cx(buttonClassName(variant, size), className)}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
