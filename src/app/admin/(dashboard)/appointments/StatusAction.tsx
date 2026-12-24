"use client";

import { useId, useRef } from "react";
import { useFormStatus } from "react-dom";

import { IconBan, IconCheck, IconCheckCircle, IconUserOff } from "@/components/admin/Icons";
import { buttonClass, buttonShape } from "@/components/admin/Ui";
import { cn } from "@/lib/utils";

import { setAppointmentStatusAction } from "./actions";

export type StatusActionKind = "confirmed" | "completed" | "no_show" | "cancelled";

/* One shape for all four, told apart by colour and icon. Each colour is the
   status the button leads to: blue for confirmed, green for done, amber for
   a patient who did not come, red for cancelling. Written out in full so
   Tailwind sees every class. */
const looks: Record<
  StatusActionKind,
  { button: string; solid: string; badge: string; Icon: typeof IconCheck }
> = {
  confirmed: {
    button: "border-info/30 bg-info/[0.08] text-info hover:border-info/55 hover:bg-info/[0.14]",
    solid: "bg-info text-surface hover:bg-info/90",
    badge: "bg-info/12 text-info",
    Icon: IconCheck,
  },
  completed: {
    button:
      "border-positive/30 bg-positive/[0.08] text-positive hover:border-positive/55 hover:bg-positive/[0.14]",
    solid: "bg-positive text-surface hover:bg-positive/90",
    badge: "bg-positive/12 text-positive",
    Icon: IconCheckCircle,
  },
  no_show: {
    button:
      "border-warning/30 bg-warning/[0.08] text-warning hover:border-warning/55 hover:bg-warning/[0.14]",
    solid: "bg-warning text-surface hover:bg-warning/90",
    badge: "bg-warning/12 text-warning",
    Icon: IconUserOff,
  },
  cancelled: {
    button:
      "border-danger/30 bg-danger/[0.08] text-danger hover:border-danger/55 hover:bg-danger/[0.14]",
    solid: "bg-danger text-surface hover:bg-danger/90",
    badge: "bg-danger/12 text-danger",
    Icon: IconBan,
  },
};

/**
 * A status change for one appointment — confirm, completed, no-show, cancel —
 * that asks first.
 *
 * The click opens a native `<dialog>` naming the patient and the time, so a
 * tap on the wrong button changes nothing. The dialog sits inside the form,
 * so its "Yes" button is the submit, and anything passed as `children` (the
 * "tell the patient" checkbox, for Confirm) is posted with it.
 *
 * With JavaScript off the dialog cannot open and the button submits directly,
 * as `ConfirmSubmit` does: the server action is what validates either way.
 */
export function StatusAction({
  appointmentId,
  csrf,
  kind,
  label,
  formId,
  dialog,
  compact = false,
  back,
  children,
}: {
  appointmentId: string;
  csrf: string;
  kind: StatusActionKind;
  label: string;
  /** Lets a field elsewhere on the page post with this form. */
  formId?: string;
  dialog: {
    title: string;
    /** Who and when, e.g. "Arta Krasniqi · e premte, 18 dhjetor, 10:00". */
    subject: string;
    body: string;
    note: string;
    confirmLabel: string;
    cancelLabel: string;
  };
  /** An icon-only button, named by its tooltip: for a row in a list. */
  compact?: boolean;
  /** Where to come back to afterwards, e.g. the filtered list. */
  back?: string;
  /** Shown in the dialog and posted with the form. */
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const look = looks[kind];
  /* Unique per instance: a list shows the same button on many rows. */
  const titleId = useId();

  return (
    <form id={formId} action={setAppointmentStatusAction}>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="id" value={appointmentId} />
      <input type="hidden" name="status" value={kind} />
      {back && <input type="hidden" name="back" value={back} />}

      <button
        type="submit"
        data-tip={compact ? label : undefined}
        aria-label={compact ? `${label}: ${dialog.subject}` : undefined}
        className={
          compact
            ? cn(
                "admin-tip flex h-8 w-8 items-center justify-center rounded-md border transition-colors",
                look.button,
              )
            : buttonShape("sm", cn("border", look.button))
        }
        onClick={(event) => {
          const element = ref.current;
          if (!element || typeof element.showModal !== "function") return;
          event.preventDefault();
          element.showModal();
        }}
      >
        <look.Icon className="h-3.5 w-3.5" />
        {!compact && label}
      </button>

      <dialog ref={ref} aria-labelledby={titleId} className="admin-dialog w-[min(100%-2rem,28rem)]">
        <div className="px-6 pt-6 pb-5 text-left">
          <span
            aria-hidden="true"
            className={cn("flex h-11 w-11 items-center justify-center rounded-full", look.badge)}
          >
            <look.Icon className="h-5 w-5" />
          </span>
          <h2 id={titleId} className="mt-4 font-display text-[1.25rem] leading-snug text-fg">
            {dialog.title}
          </h2>
          <p className="mt-1.5 text-[0.9375rem] font-medium text-fg">{dialog.subject}</p>
          <p className="mt-2 text-[0.875rem] leading-relaxed text-fg-muted">
            {dialog.body} {dialog.note}
          </p>

          {children && <div className="mt-4">{children}</div>}
        </div>

        <div className="admin-divide flex flex-col-reverse gap-2 border-t px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            className={buttonClass("secondary", "md")}
            onClick={() => ref.current?.close()}
          >
            {dialog.cancelLabel}
          </button>
          <ConfirmButton className={look.solid} pendingLabel={`${dialog.confirmLabel}…`}>
            {dialog.confirmLabel}
          </ConfirmButton>
        </div>
      </dialog>
    </form>
  );
}

/* Greys out from the first tap until the page has updated, so a slow confirm
   (it may be sending an email) cannot be sent twice. */
function ConfirmButton({
  children,
  className,
  pendingLabel,
}: {
  children: React.ReactNode;
  className: string;
  pendingLabel: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending || undefined}
      className={buttonShape("md", className)}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
