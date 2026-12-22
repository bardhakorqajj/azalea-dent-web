"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { IconCheck, IconClose, IconWarning } from "./Icons";

/**
 * The banner shown after a save, a delete or a failure.
 *
 * The notice travels in the query string, not in client state, because most
 * actions here end in a `redirect()` — the page that renders next is a fresh
 * server render, and anything held in React state would be gone by then. It
 * also means a save is still reported when the form was submitted before the
 * page hydrated.
 *
 * There is deliberately no state and no effect here. An earlier version
 * stripped the parameter from the URL in a `useEffect` so a refresh would not
 * repeat the message; that also made `notice` disappear from `searchParams`,
 * which is where the banner reads it from — so the message erased itself a
 * moment after appearing. Dismissing is a link to the same page without the
 * parameter, which is a navigation the reader asked for rather than something
 * happening to them.
 *
 * Only a fixed set of keys is rendered, so nothing arbitrary from a URL ever
 * reaches the page.
 */

export type NoticeKind =
  | "saved"
  | "deleted"
  | "error"
  | "signed_out"
  | "imported"
  | "confirmation_sent"
  | "confirmation_partial"
  | "confirmation_failed"
  | "confirmation_none"
  | "confirmation_unrecorded"
  | "placeholder_error";

/** Notices that report something the reader has to act on. */
const WARNINGS: ReadonlySet<string> = new Set([
  "error",
  "confirmation_partial",
  "confirmation_failed",
  "confirmation_none",
  "confirmation_unrecorded",
  "placeholder_error",
]);

export function Toast({
  messages,
  closeLabel,
}: {
  /** Translated text per notice key; an unknown key renders nothing. */
  messages: Partial<Record<NoticeKind, string>>;
  closeLabel: string;
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const notice = searchParams.get("notice");
  if (!notice) return null;
  /* A delete that can be undone is reported by the undo bar instead. */
  if (notice === "deleted" && searchParams.get("undo")) return null;

  const template = messages[notice as NoticeKind];
  if (!template) return null;

  const count = searchParams.get("count");
  const message = count ? template.replace("{count}", count) : template;
  const isError = WARNINGS.has(notice);

  /* The same page, minus the notice. */
  const params = new URLSearchParams(searchParams.toString());
  params.delete("notice");
  params.delete("count");
  const query = params.toString();
  const dismissHref = query === "" ? pathname : `${pathname}?${query}`;

  return (
    <div
      role="status"
      aria-live="polite"
      className={
        "mt-5 flex items-start gap-3 rounded-sm border px-4 py-3 text-[0.9375rem] " +
        (isError
          ? "border-danger/25 bg-danger/[0.07] text-danger"
          : "border-positive/20 bg-positive/[0.07] text-positive")
      }
    >
      {isError ? (
        <IconWarning className="mt-0.5 h-[1.0625rem] w-[1.0625rem] shrink-0" />
      ) : (
        <IconCheck className="mt-0.5 h-[1.0625rem] w-[1.0625rem] shrink-0" />
      )}

      <p className="min-w-0 flex-1">{message}</p>

      <Link
        href={dismissHref}
        replace
        scroll={false}
        aria-label={closeLabel}
        className="-mt-0.5 -mr-1 rounded-sm p-1 opacity-70 transition-opacity hover:opacity-100"
      >
        <IconClose className="h-4 w-4" />
      </Link>
    </div>
  );
}
