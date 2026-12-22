"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { undoDeleteAction } from "@/app/admin/(dashboard)/actions";

import { IconCheck, IconClose, IconWarning } from "./Icons";
import { SubmitButton } from "./SubmitButton";

/**
 * The bar shown after a delete, with a button to take it back.
 *
 * Like the Toast, it reads the URL (`?undo=<id>` after a delete,
 * `?undone=ok|gone|conflict` after an undo) because a delete ends in a
 * redirect, and so it is rendered once, in the dashboard's layout, for every
 * section. Leaving the page or closing it drops the parameter; the delete
 * can still be taken back for a day, just not from here.
 */
export function UndoBar({
  csrfToken,
  labels,
}: {
  csrfToken: string;
  labels: {
    undo: string;
    undoDeleted: string;
    undone: string;
    undoGone: string;
    undoConflict: string;
    close: string;
    saving: string;
  };
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const undo = searchParams.get("undo");
  const undone = searchParams.get("undone");
  if (!undo && !undone) return null;

  const params = new URLSearchParams(searchParams.toString());
  params.delete("undo");
  params.delete("undone");
  params.delete("notice");
  const query = params.toString();
  const here = query === "" ? pathname : `${pathname}?${query}`;

  const failed = undone === "gone" || undone === "conflict";
  const message = undo
    ? labels.undoDeleted
    : undone === "ok"
      ? labels.undone
      : undone === "conflict"
        ? labels.undoConflict
        : labels.undoGone;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 lg:left-[var(--admin-sidebar)]">
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-auto flex max-w-xl items-center gap-3 rounded-lg bg-solid py-2 pr-2 pl-4 text-[0.875rem] text-solid-fg shadow-overlay"
      >
        {failed ? (
          <IconWarning className="h-4 w-4 shrink-0 opacity-80" />
        ) : (
          <IconCheck className="h-4 w-4 shrink-0 opacity-80" />
        )}
        <p className="min-w-0 flex-1">{message}</p>

        {undo && (
          <form action={undoDeleteAction}>
            <input type="hidden" name="csrf" value={csrfToken} />
            <input type="hidden" name="undo" value={undo} />
            <input type="hidden" name="back" value={here} />
            <SubmitButton
              pendingLabel={labels.saving}
              tone="secondary"
              size="sm"
              className="whitespace-nowrap"
            >
              {labels.undo}
            </SubmitButton>
          </form>
        )}

        <Link
          href={here}
          replace
          scroll={false}
          aria-label={labels.close}
          className="rounded-sm p-1.5 opacity-70 transition-opacity hover:opacity-100"
        >
          <IconClose className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
