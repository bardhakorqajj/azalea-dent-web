import { execute, query, queryOne } from "@/lib/db/client";
import { generateVapidKeys, type PushSubscriptionKeys, type VapidKeys } from "@/lib/push";

/**
 * The devices that receive push notifications, and the dashboard's own
 * signing keys.
 *
 * The keys are made here, on first use, and kept in the `setting` table, so
 * switching notifications on needs no environment variables: the database is
 * already where the dashboard keeps what it must not lose. They are never
 * sent to a browser except the public half, which is public by design.
 *
 * Every function tolerates a database that has not had migration 0003 yet,
 * and says so through `unavailable`, rather than breaking the page or the
 * booking that called it.
 */

const VAPID_SETTING = "push.vapid";

/** Postgres' "undefined table". */
function isMissingTable(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === "42P01";
}

export class PushUnavailableError extends Error {
  constructor() {
    super("Push notifications need migration 0003_push_subscriptions.sql.");
  }
}

/** The key pair, created once and then read back for ever after. */
export async function getOrCreateVapidKeys(): Promise<VapidKeys> {
  const existing = await readVapidKeys();
  if (existing) return existing;

  /* Two devices subscribing at the same moment must end up with one pair:
     whichever insert lands first wins, and both read that one back. */
  await execute(
    `insert into setting (key, value) values ($1, $2::jsonb)
     on conflict (key) do nothing`,
    [VAPID_SETTING, JSON.stringify(generateVapidKeys())],
  );
  const created = await readVapidKeys();
  if (!created) throw new Error("The push keys could not be stored.");
  return created;
}

export async function readVapidKeys(): Promise<VapidKeys | null> {
  const row = await queryOne<{ value: unknown }>("select value from setting where key = $1", [
    VAPID_SETTING,
  ]);
  const value = row?.value as Partial<VapidKeys> | undefined;
  return typeof value?.publicKey === "string" && typeof value.privateKey === "string"
    ? { publicKey: value.publicKey, privateKey: value.privateKey }
    : null;
}

export type PushDevice = {
  id: string;
  endpoint: string;
  user_agent: string | null;
  created_at: Date;
  last_sent_at: Date | null;
};

export async function listPushDevices(): Promise<PushDevice[] | "unavailable"> {
  try {
    return await query<PushDevice>(
      `select id::text as id, endpoint, user_agent, created_at, last_sent_at
         from push_subscription order by created_at desc`,
    );
  } catch (error) {
    if (isMissingTable(error)) return "unavailable";
    throw error;
  }
}

/** Every device, with the keys needed to send to it. */
export async function pushTargets(): Promise<PushSubscriptionKeys[]> {
  try {
    return await query<PushSubscriptionKeys>(
      "select endpoint, p256dh, auth from push_subscription",
    );
  } catch (error) {
    if (isMissingTable(error)) return [];
    throw error;
  }
}

/** Adds a device, or refreshes its keys if it subscribed before. */
export async function savePushSubscription(
  subscription: PushSubscriptionKeys & { userAgent: string | null },
): Promise<void> {
  try {
    await execute(
      `insert into push_subscription (endpoint, p256dh, auth, user_agent)
       values ($1, $2, $3, $4)
       on conflict (endpoint) do update
         set p256dh = excluded.p256dh, auth = excluded.auth, user_agent = excluded.user_agent`,
      [subscription.endpoint, subscription.p256dh, subscription.auth, subscription.userAgent],
    );
  } catch (error) {
    if (isMissingTable(error)) throw new PushUnavailableError();
    throw error;
  }
}

export async function deletePushSubscription(endpoint: string): Promise<void> {
  try {
    await execute("delete from push_subscription where endpoint = $1", [endpoint]);
  } catch (error) {
    if (!isMissingTable(error)) throw error;
  }
}

export async function deletePushDevice(id: string): Promise<void> {
  try {
    await execute("delete from push_subscription where id = $1", [id]);
  } catch (error) {
    if (!isMissingTable(error)) throw error;
  }
}

export async function markPushSent(endpoint: string): Promise<void> {
  await execute("update push_subscription set last_sent_at = now() where endpoint = $1", [endpoint]);
}
