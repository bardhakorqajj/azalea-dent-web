import type { AdminDictionary } from "@/admin/get-dictionary";
import type { AppointmentStatus } from "@/lib/db/types";

import type { StatusActionKind } from "./StatusAction";

/**
 * The status changes an appointment can take from where it is, shared by
 * its own page and the quick actions in the list, so both offer the same.
 */
export function nextStatusActions(status: AppointmentStatus): StatusActionKind[] {
  if (status === "pending") return ["confirmed", "cancelled"];
  if (status === "confirmed") return ["completed", "no_show", "cancelled"];
  return (["confirmed", "completed", "no_show", "cancelled"] as const).filter(
    (kind) => kind !== status,
  );
}

/** The button label and the dialog's words for one status change. */
export function statusActionWords(kind: StatusActionKind, dict: AdminDictionary) {
  const t = dict.appointments;
  const sd = t.statusDialog;
  if (kind === "confirmed") {
    return { label: t.confirm, title: sd.confirmedTitle, body: sd.confirmedBody, yes: sd.confirmedAction };
  }
  if (kind === "completed") {
    return { label: t.markCompleted, title: sd.completedTitle, body: sd.completedBody, yes: sd.completedAction };
  }
  if (kind === "no_show") {
    return { label: t.markNoShow, title: sd.noShowTitle, body: sd.noShowBody, yes: sd.noShowAction };
  }
  return { label: t.cancelAppointment, title: sd.cancelledTitle, body: sd.cancelledBody, yes: sd.cancelledAction };
}
