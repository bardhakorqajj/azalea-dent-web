import {
  createCipheriv,
  createECDH,
  createHmac,
  createPrivateKey,
  createPublicKey,
  randomBytes,
  sign,
  type KeyObject,
} from "node:crypto";

/**
 * Web Push, the standard way a server makes a phone show a notification.
 *
 * Written against the standards rather than pulled in as a library, the same
 * as the rest of the project's integrations: the whole of it is two pieces of
 * cryptography.
 *
 *   - VAPID (RFC 8292): every request to a push service carries a short token
 *     signed with the dashboard's own key pair, which is how Google or Apple
 *     know the notification comes from whoever the phone subscribed to.
 *   - Message encryption (RFC 8291, `aes128gcm`): the notification is
 *     encrypted to the phone's own key before it leaves, so the push service
 *     carries a patient's name without being able to read it.
 *
 * Nothing in this file touches the database or the network on its own; the
 * sending function takes `fetch` as a parameter so the tests can watch it.
 */

// === Encoding =============================================================

export function base64url(bytes: Buffer | Uint8Array): string {
  return Buffer.from(bytes).toString("base64url");
}

export function fromBase64url(text: string): Buffer {
  return Buffer.from(text, "base64url");
}

// === Keys =================================================================

/** The dashboard's VAPID key pair, as the browser and the JWT need them. */
export type VapidKeys = {
  /** The uncompressed P-256 point (65 bytes), base64url. Given to browsers. */
  publicKey: string;
  /** The private scalar (32 bytes), base64url. Never leaves the server. */
  privateKey: string;
};

/**
 * The private scalar at its full 32 bytes. Node drops leading zero bytes, so
 * about one key in 256 came out shorter. Node signs with it anyway, but the
 * JWK standard (RFC 7518) wants `d` at full length, and so do other tools
 * that may read the key, such as the web-push command line.
 */
function fullPrivateKey(bytes: Buffer): Buffer {
  return bytes.length >= 32 ? bytes : Buffer.concat([Buffer.alloc(32 - bytes.length), bytes]);
}

export function generateVapidKeys(): VapidKeys {
  const ecdh = createECDH("prime256v1");
  ecdh.generateKeys();
  return {
    publicKey: base64url(ecdh.getPublicKey()),
    privateKey: base64url(fullPrivateKey(ecdh.getPrivateKey())),
  };
}

/** A signing key from the raw key pair, through JWK, which needs no ASN.1. */
function signingKey(keys: VapidKeys): KeyObject {
  const point = fromBase64url(keys.publicKey);
  return createPrivateKey({
    key: {
      kty: "EC",
      crv: "P-256",
      x: base64url(point.subarray(1, 33)),
      y: base64url(point.subarray(33, 65)),
      /* Padded, for a short key saved before keys were made full length. */
      d: base64url(fullPrivateKey(fromBase64url(keys.privateKey))),
    },
    format: "jwk",
  });
}

/** The same public key as a KeyObject, for verifying in tests. */
export function vapidPublicKeyObject(publicKey: string): KeyObject {
  const point = fromBase64url(publicKey);
  return createPublicKey({
    key: {
      kty: "EC",
      crv: "P-256",
      x: base64url(point.subarray(1, 33)),
      y: base64url(point.subarray(33, 65)),
    },
    format: "jwk",
  });
}

// === VAPID ================================================================

/**
 * The `Authorization` header for one push request.
 *
 * The token names the push service it is for (`aud`), expires within a day
 * as the RFC requires, and gives a contact address (`sub`) the push service
 * can use if the dashboard misbehaves.
 */
export function vapidAuthorization(
  endpoint: string,
  keys: VapidKeys,
  subject: string,
  now: Date = new Date(),
): string {
  const header = base64url(Buffer.from(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = base64url(
    Buffer.from(
      JSON.stringify({
        aud: new URL(endpoint).origin,
        exp: Math.floor(now.getTime() / 1000) + 12 * 60 * 60,
        sub: subject,
      }),
    ),
  );
  const unsigned = `${header}.${claims}`;
  /* JWT wants the raw r||s signature, not the DER that Node produces by default. */
  const signature = sign("sha256", Buffer.from(unsigned), {
    key: signingKey(keys),
    dsaEncoding: "ieee-p1363",
  });
  return `vapid t=${unsigned}.${base64url(signature)}, k=${keys.publicKey}`;
}

// === Encryption ===========================================================

function hmac(key: Buffer, data: Buffer): Buffer {
  return createHmac("sha256", key).update(data).digest();
}

/** HKDF with a single expand block, which is all RFC 8291 ever needs. */
function hkdf(salt: Buffer, ikm: Buffer, info: Buffer, length: number): Buffer {
  const prk = hmac(salt, ikm);
  return hmac(prk, Buffer.concat([info, Buffer.from([1])])).subarray(0, length);
}

/**
 * Encrypts a payload to one subscription, producing the request body.
 *
 * `salt` and `senderKeys` are only ever passed by the tests, to make the
 * output reproducible; in use, both are fresh for every message.
 */
export function encryptPayload(
  payload: Buffer,
  subscription: { p256dh: string; auth: string },
  options: { salt?: Buffer; senderKeys?: ReturnType<typeof createECDH> } = {},
): Buffer {
  const receiverPublic = fromBase64url(subscription.p256dh);
  const authSecret = fromBase64url(subscription.auth);

  const sender = options.senderKeys ?? createECDH("prime256v1");
  if (!options.senderKeys) sender.generateKeys();
  const senderPublic = sender.getPublicKey();
  const shared = sender.computeSecret(receiverPublic);

  const keyInfo = Buffer.concat([Buffer.from("WebPush: info\0"), receiverPublic, senderPublic]);
  const ikm = hkdf(authSecret, shared, keyInfo, 32);

  const salt = options.salt ?? randomBytes(16);
  const contentKey = hkdf(salt, ikm, Buffer.from("Content-Encoding: aes128gcm\0"), 16);
  const nonce = hkdf(salt, ikm, Buffer.from("Content-Encoding: nonce\0"), 12);

  /* One record, so it ends with the "last record" delimiter and no padding. */
  const cipher = createCipheriv("aes-128-gcm", contentKey, nonce);
  const body = Buffer.concat([
    cipher.update(Buffer.concat([payload, Buffer.from([2])])),
    cipher.final(),
    cipher.getAuthTag(),
  ]);

  const recordSize = Buffer.alloc(4);
  recordSize.writeUInt32BE(4096);

  return Buffer.concat([salt, recordSize, Buffer.from([senderPublic.length]), senderPublic, body]);
}

// === Sending ==============================================================

export type PushSubscriptionKeys = { endpoint: string; p256dh: string; auth: string };

export type PushResult =
  | { ok: true }
  /** The phone unsubscribed, or the app was removed: forget this subscription. */
  | { ok: false; gone: true; status: number }
  | { ok: false; gone: false; status: number | null; error?: string };

/** The notification as the service worker reads it. */
export type PushMessage = {
  title: string;
  body: string;
  /** Dashboard path to open when it is tapped. */
  url: string;
  /** Notifications with the same tag replace each other instead of stacking. */
  tag?: string;
};

export async function sendPush(
  subscription: PushSubscriptionKeys,
  message: PushMessage,
  keys: VapidKeys,
  subject: string,
  fetchImpl: typeof fetch = fetch,
): Promise<PushResult> {
  try {
    const body = encryptPayload(Buffer.from(JSON.stringify(message)), subscription);
    const response = await fetchImpl(subscription.endpoint, {
      method: "POST",
      headers: {
        Authorization: vapidAuthorization(subscription.endpoint, keys, subject),
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        /* A booking request is still worth seeing hours later, but not days. */
        TTL: String(24 * 60 * 60),
        Urgency: "high",
      },
      body: new Uint8Array(body),
    });

    if (response.ok) return { ok: true };
    if (response.status === 404 || response.status === 410) {
      return { ok: false, gone: true, status: response.status };
    }
    return { ok: false, gone: false, status: response.status };
  } catch (error) {
    return { ok: false, gone: false, status: null, error: String(error) };
  }
}
