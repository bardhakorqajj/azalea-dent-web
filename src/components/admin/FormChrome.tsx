"use client";

import { IconWarning } from "./Icons";
import { SubmitButton } from "./SubmitButton";
import { ActionLink } from "./Ui";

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
  cancelLabel,
  /** A delete button, or anything else that belongs beside the save. */
  extra,
  floating = true,
}: {
  saveLabel: string;
  savingLabel: string;
  cancelHref: string;
  cancelLabel: string;
  extra?: React.ReactNode;
  /** Off for a form that sits inside a page, where a floating bar would lie
      over the cards around it: the buttons then simply end the form. */
  floating?: boolean;
}) {
  return (
    /* Floating, it stays at the bottom of the window while the form is on
       screen, so a long form can be saved from wherever the editor is in it
       rather than after scrolling to its end. */
    <div
      className={
        floating
          ? "sticky bottom-3 z-20 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface/90 px-3 py-2.5 shadow-raised backdrop-blur-md"
          : "flex flex-wrap items-center gap-2"
      }
    >
      <SubmitButton pendingLabel={savingLabel}>{saveLabel}</SubmitButton>
      <ActionLink href={cancelHref} tone="quiet">
        {cancelLabel}
      </ActionLink>
      {extra && <div className="ml-auto">{extra}</div>}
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
}: {
  main: React.ReactNode;
  aside?: React.ReactNode;
}) {
  if (!aside) return <div className="space-y-5">{main}</div>;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="min-w-0 space-y-5">{main}</div>
      <div className="min-w-0 space-y-5">{aside}</div>
    </div>
  );
}
