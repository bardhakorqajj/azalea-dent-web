import { formatDateTime } from "@/admin/format";
import type { AdminDictionary, AdminLocale } from "@/admin/get-dictionary";
import { Callout, Card, CardBody, CardHeader, buttonClass } from "@/components/admin/Ui";
import { listPushDevices } from "@/lib/db/repos/push";

import { removePushDeviceAction } from "./actions";
import { PushSwitch } from "./PushSwitch";

/** "iPhone · Safari", "Android · Chrome": enough to tell the devices apart. */
function deviceLabel(userAgent: string | null): string {
  if (!userAgent) return "—";
  const device = /iPhone/.test(userAgent)
    ? "iPhone"
    : /iPad/.test(userAgent)
      ? "iPad"
      : /Android/.test(userAgent)
        ? "Android"
        : /Windows/.test(userAgent)
          ? "Windows"
          : /Macintosh/.test(userAgent)
            ? "Mac"
            : /Linux/.test(userAgent)
              ? "Linux"
              : "—";
  const browser = /Edg\//.test(userAgent)
    ? "Edge"
    : /Firefox\//.test(userAgent)
      ? "Firefox"
      : /Chrome\//.test(userAgent)
        ? "Chrome"
        : /Safari\//.test(userAgent)
          ? "Safari"
          : null;
  return browser ? `${device} · ${browser}` : device;
}

/**
 * Settings → Notifications → Phone notifications: the switch for this device,
 * and every device that currently receives them.
 */
export async function PushCard({
  csrf,
  dict,
  locale,
}: {
  csrf: string;
  dict: AdminDictionary;
  locale: AdminLocale;
}) {
  const t = dict.settings;
  const devices = await listPushDevices();

  return (
    <Card>
      <CardHeader title={t.pushTitle} hint={t.pushHint} />
      <CardBody className="space-y-6">
        {devices === "unavailable" ? (
          <Callout tone="warning">{t.pushUnavailable}</Callout>
        ) : (
          <>
            <PushSwitch csrf={csrf} labels={t} />

            <div>
              <p className="admin-label mb-2">{t.pushDevicesTitle}</p>
              {devices.length === 0 ? (
                <p className="text-[0.875rem] text-ink-500 dark:text-bone-300">{t.pushNoDevices}</p>
              ) : (
                <ul className="admin-divide divide-y rounded-sm border border-ink-900/10 dark:border-bone-50/10">
                  {devices.map((device) => (
                    <li key={device.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                      <div className="min-w-0">
                        <p className="text-[0.9375rem] text-ink-800 dark:text-bone-100">
                          {deviceLabel(device.user_agent)}
                        </p>
                        <p className="text-[0.8125rem] text-ink-500 dark:text-bone-300">
                          {t.pushAdded.replace("{date}", formatDateTime(device.created_at, locale))}
                          {device.last_sent_at &&
                            ` · ${t.pushLastSent.replace("{date}", formatDateTime(device.last_sent_at, locale))}`}
                        </p>
                      </div>
                      <form action={removePushDeviceAction}>
                        <input type="hidden" name="csrf" value={csrf} />
                        <input type="hidden" name="id" value={device.id} />
                        <button type="submit" className={buttonClass("quiet", "sm")}>
                          {t.pushRemove}
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
}
