-- ---------------------------------------------------------------------------
-- Reminders 12 hours before an appointment.
--
-- `reminder_sent_for` is the start time a reminder was sent for, not just
-- whether one was sent: an appointment moved to another day or hour gets a
-- reminder for its new time, with nothing to reset when it is edited.
--
-- Until this is applied the reminder job answers that the migration is
-- missing and sends nothing; the rest of the site is unaffected.
-- ---------------------------------------------------------------------------

alter table appointment
  add column reminder_sent_for timestamptz;
