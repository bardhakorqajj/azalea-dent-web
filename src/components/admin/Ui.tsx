import Link from "next/link";

import { cn } from "@/lib/utils";

import { IconChevronRight, IconInfo, IconWarning } from "./Icons";

/**
 * The dashboard's presentational building blocks.
 *
 * All server components — none of them holds state. Anything that needs a
 * click handler lives in its own `"use client"` file, so the dashboard ships
 * as little JavaScript as it can get away with.
 *
 * Colours are written as roles (`text-fg-muted`, `bg-surface`, `border-line`)
 * from `admin.css`, which carry their own dark-theme values — so nothing here
 * needs a `dark:` twin.
 */

// === Page furniture =======================================================

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** A small line above the title — the date on the overview, say. */
  eyebrow?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-[0.75rem] font-medium tracking-[0.12em] text-accent-fg uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-[1.625rem] leading-[1.15] text-fg sm:text-[1.875rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-[0.875rem] text-fg-muted">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Breadcrumbs({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-2.5">
      <ol className="flex flex-wrap items-center gap-1 text-[0.8125rem] text-fg-muted">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="rounded-md px-1 py-0.5 transition-colors hover:bg-fg/5 hover:text-fg"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={cn("px-1 py-0.5", last && "font-medium text-fg")}
                >
                  {item.label}
                </span>
              )}
              {!last && (
                <IconChevronRight className="h-3.5 w-3.5 shrink-0 text-fg-subtle" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// === Cards ================================================================

export function Card({
  children,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  return <Tag className={cn("admin-card", className)}>{children}</Tag>;
}

export function CardHeader({
  title,
  hint,
  actions,
  icon,
  className,
}: {
  title: string;
  hint?: string;
  actions?: React.ReactNode;
  /** A small icon in a tinted square, beside the title. */
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "admin-divide flex min-h-[3.25rem] flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b px-4 py-2.5 sm:flex-nowrap sm:px-5",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {icon && (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent/12 text-accent-fg">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="font-sans text-[0.9375rem] font-semibold tracking-normal text-fg">
            {title}
          </h2>
          {hint && <p className="mt-0.5 text-[0.8125rem] leading-snug text-fg-muted">{hint}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

export function CardBody({
  children,
  className,
  padded = true,
}: {
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return <div className={cn(padded && "px-4 py-4 sm:px-5", className)}>{children}</div>;
}

/** The small "View all ›" link in a card's header. */
export function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-0.5 rounded-md px-2 py-1 text-[0.8125rem] font-medium text-fg-muted transition-colors hover:bg-fg/5 hover:text-fg"
    >
      {children}
      <IconChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/**
 * One number, with a link to the list it came from.
 *
 * `emphasis` marks a tile that means "something is waiting for you" — pending
 * requests, unread messages — and is only set when the count is non-zero, so
 * nothing shouts when the clinic is up to date.
 */
export function StatCard({
  label,
  value,
  hint,
  href,
  icon,
  emphasis = false,
}: {
  label: string;
  value: number | string;
  hint?: string;
  href: string;
  icon?: React.ReactNode;
  emphasis?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "admin-card admin-card-interactive group relative flex h-full items-center gap-3 overflow-hidden px-3.5 py-3 sm:px-4",
        emphasis && "border-accent/45",
      )}
    >
      {/* A thin accent along the left edge of a tile that wants attention. */}
      {emphasis && (
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-accent" />
      )}

      {icon && (
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
            emphasis
              ? "bg-accent/18 text-accent-fg"
              : "bg-fg/[0.05] text-fg-subtle group-hover:text-fg-muted",
          )}
        >
          {icon}
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[0.8125rem] font-medium text-fg-muted">
          {label}
        </span>
        <span className="mt-0.5 flex items-baseline gap-2">
          <span className="tnum font-display text-[1.5rem] leading-none tracking-tight text-fg">
            {value}
          </span>
          {hint && <span className="truncate text-[0.75rem] text-fg-subtle">{hint}</span>}
        </span>
      </span>

      <IconChevronRight className="h-4 w-4 shrink-0 text-fg-subtle opacity-0 transition-[opacity,transform] group-hover:translate-x-0.5 group-hover:opacity-100" />
    </Link>
  );
}

// === Buttons ==============================================================

type ButtonTone = "primary" | "secondary" | "quiet" | "danger";
type ButtonSize = "md" | "sm";

const tones: Record<ButtonTone, string> = {
  primary:
    "bg-solid text-solid-fg shadow-[0_1px_2px_rgb(0_0_0/0.12),inset_0_1px_0_rgb(255_255_255/0.08)] hover:bg-solid/88 active:bg-solid/80",
  secondary:
    "border border-line-strong bg-surface-raised text-fg shadow-[0_1px_1px_rgb(30_34_38/0.04)] hover:border-fg/30 hover:bg-surface-muted dark:bg-transparent dark:hover:bg-fg/[0.06]",
  quiet: "text-fg-muted hover:bg-fg/[0.06] hover:text-fg",
  danger:
    "border border-danger/35 text-danger hover:border-danger/70 hover:bg-danger/[0.07]",
};

const buttonSizes: Record<ButtonSize, string> = {
  md: "min-h-10 px-3.5 text-[0.875rem]",
  sm: "min-h-8 px-2.5 text-[0.8125rem]",
};

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-[0.625rem] font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-150 select-none disabled:cursor-not-allowed disabled:opacity-55";

export function buttonClass(
  tone: ButtonTone = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(buttonBase, tones[tone], buttonSizes[size], className);
}

/** A button's shape and size without its colours, for a button that brings
    its own (the appointment status actions). */
export function buttonShape(size: ButtonSize = "md", className?: string): string {
  return cn(buttonBase, buttonSizes[size], className);
}

export function ActionLink({
  href,
  children,
  tone = "secondary",
  size = "md",
  className,
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  tone?: ButtonTone;
  size?: ButtonSize;
  className?: string;
  external?: boolean;
}) {
  const classes = buttonClass(tone, size, className);

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}

// === Badges ===============================================================

type BadgeTone = "neutral" | "positive" | "warning" | "danger" | "info" | "gold";

/* Each tone is its own text colour over a faint tint of itself, with a dot
   of the same colour — so a status is told apart by word, colour and shape
   together, never colour alone. */
const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-fg/[0.06] text-fg-muted ring-fg/10",
  positive: "bg-positive/10 text-positive ring-positive/20",
  warning: "bg-warning/10 text-warning ring-warning/25",
  danger: "bg-danger/10 text-danger ring-danger/20",
  info: "bg-info/10 text-info ring-info/20",
  gold: "bg-accent/15 text-accent-fg ring-accent/30",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.75rem] font-medium whitespace-nowrap ring-1 ring-inset",
        badgeTones[tone],
        className,
      )}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-80" />
      {children}
    </span>
  );
}

export type { BadgeTone };

// === Callouts =============================================================

type CalloutTone = "info" | "warning" | "success" | "danger";

const calloutTones: Record<CalloutTone, string> = {
  info: "border-info/20 bg-info/[0.06] text-info",
  warning: "border-warning/25 bg-warning/[0.07] text-warning",
  success: "border-positive/20 bg-positive/[0.07] text-positive",
  danger: "border-danger/25 bg-danger/[0.07] text-danger",
};

export function Callout({
  title,
  children,
  tone = "info",
  className,
}: {
  title?: string;
  children?: React.ReactNode;
  tone?: CalloutTone;
  className?: string;
}) {
  const Icon = tone === "info" || tone === "success" ? IconInfo : IconWarning;

  return (
    <div
      className={cn(
        "flex gap-2.5 rounded-xl border px-3.5 py-2.5 text-[0.8125rem] leading-relaxed",
        calloutTones[tone],
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && "mt-0.5")}>{children}</div>}
      </div>
    </div>
  );
}

// === Empty and loading states =============================================

export function EmptyState({
  title,
  hint,
  action,
  icon,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-9 text-center">
      {icon && (
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent-fg ring-1 ring-accent/20 ring-inset">
          {icon}
        </div>
      )}
      <p className="font-display text-[1.0625rem] text-fg">{title}</p>
      {hint && (
        <p className="mt-1 max-w-sm text-[0.8125rem] leading-relaxed text-fg-muted">{hint}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/**
 * Placeholder blocks for a `loading.tsx`. A slow, gentle pulse rather than a
 * shimmer sweeping across — an appointment list that flickers looks like
 * something is wrong with it.
 */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-fg/[0.07]", className)} />;
}

export function SkeletonTable({ rows = 6 }: { rows?: number }) {
  return (
    <Card>
      <div className="admin-divide border-b px-5 py-3.5">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="admin-divide divide-y">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="flex items-center gap-4 px-5 py-4">
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="hidden h-4 w-28 sm:block" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </Card>
  );
}

// === Tables ===============================================================

export function TableWrap({ children }: { children: React.ReactNode }) {
  /* The table scrolls inside its own box rather than making the page scroll
     sideways, which is what keeps a wide table usable on a phone. The bottom
     corners follow the card's, so a hovered last row is not square-cornered
     inside a rounded card. */
  return (
    <div className="-mx-px overflow-x-auto rounded-b-[0.8125rem]">
      <table className="admin-table">{children}</table>
    </div>
  );
}

// === Misc =================================================================

export function FieldValue({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-[0.75rem] font-medium tracking-wide text-fg-subtle uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-[0.9375rem] text-fg">{children}</dd>
    </div>
  );
}

/** A dash, so an empty cell reads as "nothing here" rather than as a gap. */
export function Dash() {
  return (
    <span aria-hidden="true" className="text-fg-subtle">
      —
    </span>
  );
}
