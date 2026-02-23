"use client";

import type { FocusEventHandler, MouseEventHandler, ReactNode } from "react";

type PrimaryButtonProps = {
  children: ReactNode;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  onMouseEnter?: MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>;
  onFocus?: FocusEventHandler<HTMLAnchorElement | HTMLButtonElement>;
  onMouseDown?: MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>;
} & (
  | {
      href: string;
      onClick?: never;
    }
  | {
      href?: never;
      onClick?: MouseEventHandler<HTMLButtonElement>;
    }
);

export function PrimaryButton({
  children,
  className,
  type = "button",
  disabled,
  onMouseEnter,
  onFocus,
  onMouseDown,
  ...props
}: PrimaryButtonProps) {
  const classes = `primary-button shimmer-gold ${className ?? ""}`.trim();

  if ("href" in props && props.href) {
    return (
      <a
        href={props.href}
        className={classes}
        onMouseEnter={onMouseEnter}
        onFocus={onFocus}
        onMouseDown={onMouseDown}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      onClick={props.onClick}
      disabled={disabled}
      onMouseEnter={onMouseEnter}
      onFocus={onFocus}
      onMouseDown={onMouseDown}
    >
      {children}
    </button>
  );
}
