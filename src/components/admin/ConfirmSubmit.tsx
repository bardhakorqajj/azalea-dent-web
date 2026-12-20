"use client";

import { useRef } from "react";

import { buttonClass } from "./Ui";

/**
 * A submit button that asks first, using a native `<dialog>`.
 *
 * Destructive actions in this dashboard delete real clinic records, so none of
 * them fire on a single click. A native dialog is used rather than a
 * hand-rolled modal because focus trapping, Escape and the top layer are then
 * the browser's job.
 *
 * It degrades honestly: with JavaScript off the dialog cannot open, so the
 * button submits directly rather than doing nothing at all — the server action
 * is still the thing that validates and authorises.
 */
export function ConfirmSubmit({
  label,
  title,
  body,
  confirmLabel,
  cancelLabel,
  tone = "danger",
  size = "sm",
  className,
  icon,
  name,
  value,
  formAction,
  form,
}: {
  label: string;
  title: string;
  body?: string;
  confirmLabel: string;
  cancelLabel: string;
  tone?: "primary" | "secondary" | "quiet" | "danger";
  size?: "md" | "sm";
  className?: string;
  icon?: React.ReactNode;
  name?: string;
  value?: string;
  /**
   * Sends the enclosing form to a different action than its own.
   *
   * This is how a delete button lives inside an edit form without saving it:
   * the form already carries the row id and the CSRF token, which is all the
   * delete needs, and the fields it does not need are simply ignored. Without
   * this the button would submit to the form's `action` and save the record it
   * was asked to remove.
   */
  formAction?: (formData: FormData) => void | Promise<void>;
  /** The id of the form to submit, for a button placed outside it. */
  form?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="submit"
        form={form}
        name={name}
        value={value}
        formAction={formAction}
        className={buttonClass(tone, size, className)}
        onClick={(event) => {
          const element = dialog.current;
          /* No dialog support, or no ref yet: let the submit through rather
             than swallowing the click. */
          if (!element || typeof element.showModal !== "function") return;
          event.preventDefault();
          element.showModal();
        }}
      >
        {icon}
        {label}
      </button>

      <dialog ref={dialog} className="admin-dialog">
        <div className="px-6 py-5">
          <h2 className="font-display text-[1.25rem] text-fg">
            {title}
          </h2>
          {body && (
            <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-fg-muted">
              {body}
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-end gap-2.5">
            <button
              type="button"
              className={buttonClass("secondary", "md")}
              onClick={() => dialog.current?.close()}
            >
              {cancelLabel}
            </button>
            {/* Submits the form this component sits inside — to `formAction`
                when one is given, otherwise to the form's own action. */}
            <button
              type="submit"
              form={form}
              name={name}
              value={value}
              formAction={formAction}
              className={buttonClass("danger", "md")}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
