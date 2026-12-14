/**
 * "Si na gjetët?" — the optional question on the booking form.
 *
 * A fixed list rather than free text, so the dashboard can count the answers
 * (which campaign or channel brought a patient). The labels live in the
 * dictionaries under `appointment.form.referralOptions`. Adding an option is
 * adding it here and there; the database column is plain text.
 */
export const REFERRAL_OPTIONS = [
  "google",
  "instagram",
  "facebook",
  "recommendation",
  "passing_by",
  "other",
] as const;

export type Referral = (typeof REFERRAL_OPTIONS)[number];

export function isReferral(value: unknown): value is Referral {
  return typeof value === "string" && (REFERRAL_OPTIONS as readonly string[]).includes(value);
}
