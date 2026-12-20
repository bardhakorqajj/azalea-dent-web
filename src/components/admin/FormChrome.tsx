"use client";

import { IconWarning } from "./Icons";
import { SubmitButton } from "./SubmitButton";
import { ActionLink, buttonClass } from "./Ui";

/**
 * The two pieces every edit form in the dashboard repeats: the banner that
 * reports a failed submit, and the row of buttons at the bottom.
 *
 * Marked `"use client"` because they are only ever used inside the resource
 * forms, which are client components so that `useActionState` can put each
 * error next to its field.
 */

export function FormErrorBanner({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex gap-2.5 rounded-xl border border-danger/25 bg-danger/[0.07] px-3.5 py-2.5 text-[0.8125rem] leading-relaxed text-danger"
    >
      <IconWarning className="mt-0.5 h-[1.0625rem] w-[1.0625rem] shrink-0" />
      <p>{message}</p>
    </div>
  );
}

export function FormFooter({
  saveLabel,
  savingLabel,
  cancelHref,
  onCancel,
  cancelLabel,
  /** A delete button, or anything else that belongs beside the save. */
  extra,
}: {
  saveLabel: string;
  savingLabel: string;
  cancelHref: string;
  /** Cancel without leaving the page, for a form opened in place. */
  onCancel?: () => void;
  cancelLabel: string;
  extra?: React.ReactNode;
}) {
  return (
    /* At the end of the form, in the flow: a bar floating at the bottom of
       the window lay over the cards it was scrolled past. Anulo and Ruaj sit
       at the right, Ruaj last, as in the page headers; a delete keeps to the
       left, away from them. Ruaj stays first in the markup, so it remains the
       form's default button (Enter saves); `order` places it visually. */
    <div className="flex flex-wrap items-center justify-end gap-2">
      <SubmitButton pendingLabel={savingLabel} className="order-last">
        {saveLabel}
      </SubmitButton>
      {onCancel ? (
        <button type="button" onClick={onCancel} className={buttonClass("quiet", "md")}>
          {cancelLabel}
        </button>
      ) : (
        <ActionLink href={cancelHref} tone="quiet">
          {cancelLabel}
        </ActionLink>
      )}
      {extra && <div className="order-first mr-auto">{extra}</div>}
    </div>
  );
}

/**
 * The layout every edit form shares: the content on the left, the short
 * settings (status, picture, dates) in a narrower column on the right — the
 * shape most publishing tools use, and one that fills a wide screen instead
 * of leaving half of it empty. On a phone the side column follows the main
 * one.
 */
export function FormColumns({
  main,
  aside,
  footer,
}: {
  main: React.ReactNode;
  aside?: React.ReactNode;
  /** The form's buttons, aligned under the main column's cards. */
  footer?: React.ReactNode;
}) {
  if (!aside) {
    return (
      <div className="space-y-5">
        {main}
        {footer}
      </div>
    );
  }

  /* The side column spans both rows, so the footer sits right under the main
     cards (its row takes the leftover height and the footer keeps to its top)
     and ends at their right edge. On a phone it comes last, after the side
     column's fields. */
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="min-w-0 space-y-5">{main}</div>
      <div className="min-w-0 space-y-5 lg:row-span-2">{aside}</div>
      {footer && <div className="min-w-0 lg:col-start-1">{footer}</div>}
    </div>
  );
}
