"use client";

import { useRef } from "react";

import { IconClose } from "./Icons";
import { buttonClass } from "./Ui";

/**
 * A button that opens a short form in a native `<dialog>`.
 *
 * Used for the small "add one" forms that used to sit in a column beside a
 * list, taking a quarter of the page whether anyone was adding anything or
 * not. The form itself is passed in as children, so it stays a server-rendered
 * form posting to a server action; the dialog closes as it submits, and the
 * page that comes back shows the result.
 */
export function DialogButton({
  label,
  title,
  hint,
  closeLabel,
  icon,
  tone = "secondary",
  size = "md",
  children,
}: {
  label: string;
  title: string;
  hint?: string;
  closeLabel: string;
  icon?: React.ReactNode;
  tone?: "primary" | "secondary" | "quiet";
  size?: "md" | "sm";
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        className={buttonClass(tone, size)}
        onClick={() => dialog.current?.showModal()}
      >
        {icon}
        {label}
      </button>

      <dialog
        ref={dialog}
        className="admin-dialog"
        aria-label={title}
        /* A click on the backdrop lands on the dialog element itself. */
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        /* The browser only fires submit once its own validation passed, so a
           missing required field keeps the dialog open to fix it. */
        onSubmit={() => dialog.current?.close()}
      >
        <div className="admin-divide flex items-start justify-between gap-4 border-b px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="font-sans text-[1rem] font-semibold text-fg">{title}</h2>
            {hint && <p className="mt-0.5 text-[0.8125rem] text-fg-muted">{hint}</p>}
          </div>
          <button
            type="button"
            aria-label={closeLabel}
            className={buttonClass("quiet", "sm", "-mr-1.5 px-2")}
            onClick={() => dialog.current?.close()}
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </dialog>
    </>
  );
}
