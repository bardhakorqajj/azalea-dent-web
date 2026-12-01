import { clinic } from "@/content/clinic";
import { deletePushSubscription, markPushSent, pushTargets, readVapidKeys } from "@/lib/db/repos/push";
import { readSettings } from "@/lib/db/repos/settings";
import { sendPush, type PushMessage } from "@/lib/push";

/**
 * Tells every phone that switched notifications on.
 *
 * Called with `after()`, once the patient already has their answer, so a slow
 * push service can never slow down a booking. Everything is swallowed and
 * logged: by the time this runs the request is stored and the email has gone,
 * and a notification is a convenience on top of that, never the record.
 *
 * A device the push service reports as gone (the app was removed, or
 * notifications were switched off on the phone) is forgotten, so the list in
 * Settings stays truthful without anyone tidying it.
 */
export async function notifyDevices(message: PushMessage): Promise<void> {
  try {
    const targets = await pushTargets();
    if (targets.length === 0) return;

    const keys = await readVapidKeys();
    if (!keys) return;

    const settings = await readSettings();
    const contact = settings.notifyEmail.trim() || settings.email.trim() || clinic.email || "";
    /* The push services want a way to reach whoever runs the sender. */
    const subject = contact ? `mailto:${contact}` : "mailto:admin@azalea-dent.org";

    await Promise.all(
      targets.map(async (target) => {
        const result = await sendPush(target, message, keys, subject);
        if (result.ok) return markPushSent(target.endpoint);
        if (result.gone) return deletePushSubscription(target.endpoint);
        console.error(
          `Push notification failed (${result.status ?? "network"}) for ${new URL(target.endpoint).host}`,
          "error" in result ? result.error : "",
        );
      }),
    );
  } catch (error) {
    console.error("Push notifications failed:", error);
  }
}
