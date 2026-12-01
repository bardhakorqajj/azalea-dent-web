"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getAdminDictionary } from "@/admin/get-dictionary";
import { getAdminLocale } from "@/admin/locale";
import {
  setPassword,
  updateAccountDetails,
  verifyCurrentPassword,
} from "@/lib/admin/account";
import { locales, type Locale } from "@/i18n/config";
import {
  requireAdminForAction,
  requireAdminMutation,
  UnauthorizedError,
  verifySameOrigin,
} from "@/lib/admin/auth";
import {
  errorState,
  isValidEmail,
  isValidHref,
  lines,
  str,
  successState,
  textBlock,
  timeStr,
  type ActionState,
} from "@/lib/admin/forms";
import { passwordProblems, PASSWORD_MIN_LENGTH } from "@/lib/admin/password.mjs";
import {
  createSession,
  destroyAllSessions,
  revokeSession,
  verifyCsrfToken,
} from "@/lib/admin/session";
import { clientIp, clientUserAgent } from "@/lib/admin/auth";
import { DEFAULT_TEMPLATES, unknownPlaceholders } from "@/lib/confirmation";
import {
  deletePushDevice,
  deletePushSubscription,
  getOrCreateVapidKeys,
  pushTargets,
  PushUnavailableError,
  readVapidKeys,
  savePushSubscription,
} from "@/lib/db/repos/push";
import { resetSetting, writeSettings } from "@/lib/db/repos/settings";
import { fromBase64url, sendPush } from "@/lib/push";
import { asUuid } from "@/lib/db/sql";
import {
  hoursFromDays,
  WEEKDAYS,
  type WeekdayKey,
} from "@/lib/settings/registry";
import { PUBLIC_TAGS, refreshPublic } from "@/lib/public/tags";
import { interpolate } from "@/lib/utils";

/**
 * Clinic settings, and the admin account.
 *
 * The settings half writes the values the public website states about the
 * clinic, so it invalidates the public cache. The account half never touches
 * it — a password has nothing to do with what the site says.
 */

export async function saveClinicSettingsAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);

  const email = str(formData, "email", 160);
  if (email !== "" && !isValidEmail(email)) {
    redirect("/settings?notice=error");
  }

  /* Social links become hrefs on the public site, so anything that is not
     plainly http(s) or a site-relative path is dropped rather than stored. */
  const links = (["instagram", "facebook", "tiktok", "mapsUrl"] as const).map((field) => {
    const value = str(formData, field, 400);
    return [field, value !== "" && isValidHref(value) ? value : ""] as const;
  });

  await writeSettings({
    clinicName: str(formData, "clinicName", 120),
    descriptor: str(formData, "descriptor", 120),
    email,
    phones: lines(formData, "phones", 6),
    whatsapp: str(formData, "whatsapp", 40),
    viber: str(formData, "viber", 40),
    addressStreet: str(formData, "addressStreet", 200),
    addressLocality: str(formData, "addressLocality", 120),
    addressPostalCode: str(formData, "addressPostalCode", 20),
    ...Object.fromEntries(links),
  });

  refreshPublic(PUBLIC_TAGS.settings);
  redirect("/settings?notice=saved");
}

export async function saveHoursAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);

  const byDay = Object.fromEntries(
    WEEKDAYS.map((day) => [
      day,
      {
        opens: timeStr(formData, `hours.${day}.opens`) ?? "",
        closes: timeStr(formData, `hours.${day}.closes`) ?? "",
      },
    ]),
  ) as Record<WeekdayKey, { opens: string; closes: string }>;

  await writeSettings({ hours: hoursFromDays(byDay) });

  refreshPublic(PUBLIC_TAGS.settings);
  redirect("/settings?tab=hours&notice=saved");
}

export async function saveNotificationsAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);

  const notifyEmail = str(formData, "notifyEmail", 160);
  if (notifyEmail !== "" && !isValidEmail(notifyEmail)) {
    redirect("/settings?tab=notifications&notice=error");
  }

  await writeSettings({
    notifyOnAppointment: formData.get("notifyOnAppointment") === "on",
    notifyOnMessage: formData.get("notifyOnMessage") === "on",
    notifyEmail,
  });

  redirect("/settings?tab=notifications&notice=saved");
}

/**
 * The clinic's own wording for the confirmation sent to patients.
 *
 * Only what differs from the default is stored, so a language left as it was
 * keeps following the default, and emptying a field brings the default back —
 * the same rule as every other piece of text in the dashboard.
 *
 * A placeholder the message cannot fill ("{patinet}") refuses the whole save:
 * sent as it stands, the patient would read the braces.
 */
export async function saveConfirmationTemplateAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);

  const subject: Partial<Record<Locale, string>> = {};
  const body: Partial<Record<Locale, string>> = {};

  for (const locale of locales) {
    const typedSubject = str(formData, `confirmationSubject.${locale}`, 200);
    const typedBody = textBlock(formData, `confirmationBody.${locale}`, 2_000).trim();

    if (unknownPlaceholders(typedSubject).length + unknownPlaceholders(typedBody).length > 0) {
      redirect("/settings?tab=confirmation&notice=placeholder_error");
    }

    const defaults = DEFAULT_TEMPLATES[locale];
    if (typedSubject !== "" && typedSubject !== defaults.subject) subject[locale] = typedSubject;
    if (typedBody !== "" && typedBody !== defaults.body) body[locale] = typedBody;
  }

  await writeSettings({ confirmationSubject: subject, confirmationBody: body });
  redirect("/settings?tab=confirmation&notice=saved");
}

/** Puts every language back to the default confirmation. */
export async function resetConfirmationTemplateAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);
  await resetSetting("confirmationSubject");
  await resetSetting("confirmationBody");
  redirect("/settings?tab=confirmation&notice=saved");
}

/**
 * Changes the admin password.
 *
 * The current password has to be re-entered, so a session left open on an
 * unlocked machine cannot be used to lock the owner out. Every other session
 * is ended, and a fresh one is issued for this browser — so the person who
 * made the change stays signed in and nobody else does.
 */
export async function changePasswordAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdminMutation(formData);

  const dict = getAdminDictionary(await getAdminLocale());

  const current = str(formData, "currentPassword", 200);
  const next = str(formData, "newPassword", 200);
  const confirm = str(formData, "confirmPassword", 200);

  if (!(await verifyCurrentPassword(current))) {
    return errorState(dict.settings.passwordWrong, {
      currentPassword: dict.settings.passwordWrong,
    });
  }

  if (next !== confirm) {
    return errorState(dict.settings.passwordMismatch, {
      confirmPassword: dict.settings.passwordMismatch,
    });
  }

  const problems = passwordProblems(next);
  if (problems.length > 0) {
    const messages: Record<string, string> = {
      tooShort: interpolate(dict.settings.passwordTooShort, {
        min: PASSWORD_MIN_LENGTH,
      }),
      tooLong: dict.settings.passwordTooLong,
      tooCommon: dict.settings.passwordTooCommon,
      noWhitespaceOnly: dict.errors.required,
    };
    const first = problems[0] as string;
    return errorState(messages[first] ?? dict.errors.body, {
      newPassword: messages[first] ?? dict.errors.body,
    });
  }

  await setPassword(next);

  /* Everything opened with the old password is now untrustworthy. */
  await destroyAllSessions();
  await createSession({ ip: await clientIp(), userAgent: await clientUserAgent() });

  return successState(dict.settings.passwordChanged);
}

export async function saveAccountAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);

  const email = str(formData, "accountEmail", 160);
  if (!isValidEmail(email)) redirect("/settings?tab=account&notice=error");

  await updateAccountDetails({ email, name: str(formData, "accountName", 120) || null });
  redirect("/settings?tab=account&notice=saved");
}

export async function revokeSessionAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);

  const id = asUuid(formData.get("id"));
  if (id) await revokeSession(id);

  redirect("/settings?tab=account&notice=saved");
}

// === Push notifications ====================================================

/**
 * The same three checks `requireAdminMutation` makes, for actions the push
 * switch calls directly from the browser with the token as an argument.
 */
async function requirePushCaller(csrf: string): Promise<void> {
  await requireAdminForAction();
  if (!(await verifySameOrigin())) throw new UnauthorizedError();
  if (!(await verifyCsrfToken(csrf))) throw new UnauthorizedError();
}

/** The public half of the dashboard's push key, created on first use. */
export async function pushPublicKeyAction(csrf: string): Promise<string | null> {
  await requirePushCaller(csrf);
  try {
    return (await getOrCreateVapidKeys()).publicKey;
  } catch (error) {
    console.error("Could not read or create the push keys:", error);
    return null;
  }
}

/**
 * Stores this device's subscription. The browser hands over an address at its
 * push service and two keys; each is checked for the shape the standard gives
 * it before anything is stored, since everything else here trusts them.
 */
export async function savePushSubscriptionAction(
  csrf: string,
  subscription: { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } },
): Promise<"saved" | "unavailable" | "invalid"> {
  await requirePushCaller(csrf);

  const endpoint = subscription.endpoint;
  const p256dh = subscription.keys?.p256dh;
  const auth = subscription.keys?.auth;
  if (
    typeof endpoint !== "string" ||
    typeof p256dh !== "string" ||
    typeof auth !== "string" ||
    endpoint.length > 1000 ||
    !/^https:\/\//.test(endpoint) ||
    fromBase64url(p256dh).length !== 65 ||
    fromBase64url(auth).length !== 16
  ) {
    return "invalid";
  }

  const userAgent = (await headers()).get("user-agent")?.slice(0, 300) ?? null;
  try {
    await savePushSubscription({ endpoint, p256dh, auth, userAgent });
  } catch (error) {
    if (error instanceof PushUnavailableError) return "unavailable";
    throw error;
  }
  revalidatePath("/admin/settings");
  return "saved";
}

/** Forgets this device, when its switch is turned off. */
export async function removePushSubscriptionAction(csrf: string, endpoint: string): Promise<void> {
  await requirePushCaller(csrf);
  if (typeof endpoint === "string") await deletePushSubscription(endpoint);
  revalidatePath("/admin/settings");
}

/** Forgets a device from the list, e.g. a phone that is no longer used. */
export async function removePushDeviceAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);
  const id = asUuid(formData.get("id"));
  if (id) await deletePushDevice(id);
  redirect("/settings?tab=notifications&notice=saved");
}

/** Sends a test notification to this device only. */
export async function sendTestPushAction(csrf: string, endpoint: string): Promise<boolean> {
  await requirePushCaller(csrf);
  const keys = await readVapidKeys();
  const target = (await pushTargets()).find((candidate) => candidate.endpoint === endpoint);
  if (!keys || !target) return false;

  const result = await sendPush(
    target,
    {
      title: "Azalea Dent",
      body: "Njoftimet funksionojnë në këtë pajisje.",
      url: "/settings?tab=notifications",
      tag: "test",
    },
    keys,
    "mailto:admin@azalea-dent.org",
  );
  if (!result.ok && result.gone) await deletePushSubscription(endpoint);
  return result.ok;
}
