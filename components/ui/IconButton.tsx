"use client";

import type { LucideIcon } from "lucide-react";

type BaseProps = {
  icon: LucideIcon;
  label: string;
  title?: string;
  textLabel?: string;
  className?: string;
  iconOnly?: boolean;
};

type LinkProps = BaseProps & {
  href: string;
  onClick?: never;
  external?: boolean;
};

type ActionProps = BaseProps & {
  href?: never;
  onClick: () => void;
  external?: never;
};

type IconButtonProps = LinkProps | ActionProps;

export function IconButton({
  icon: Icon,
  label,
  title,
  textLabel,
  className,
  iconOnly = false,
  ...props
}: IconButtonProps) {
  const classes = `icon-button shimmer-gold ${iconOnly ? "icon-only" : ""} ${className ?? ""}`.trim();

  if ("href" in props) {
    const isExternal = props.external ?? true;
    return (
      <a
        href={props.href}
        className={classes}
        aria-label={label}
        title={title ?? label}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noreferrer" : undefined}
      >
        <Icon size={16} aria-hidden="true" />
        {!iconOnly && textLabel ? <span>{textLabel}</span> : null}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      aria-label={label}
      title={title ?? label}
      onClick={props.onClick}
    >
      <Icon size={16} aria-hidden="true" />
      {!iconOnly && textLabel ? <span>{textLabel}</span> : null}
    </button>
  );
}
