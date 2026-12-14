-- ---------------------------------------------------------------------------
-- "Si na gjetët?" — how a patient who booked on the website found the clinic.
--
-- Optional on the form, so null when the patient skipped it (and for every
-- appointment entered in the dashboard). One of the keys in
-- `src/lib/referral.ts`: plain text rather than a check constraint, so a new
-- option needs no migration.
--
-- Until this is applied the website keeps taking bookings: the answer is then
-- only in the email the clinic receives, and the dashboard says so.
-- ---------------------------------------------------------------------------

alter table appointment
  add column referral text;

create index appointment_referral_idx on appointment (referral, created_at)
  where referral is not null;
