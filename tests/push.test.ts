import { createDecipheriv, createECDH, createHmac, verify } from "node:crypto";

import { describe, expect, it, vi } from "vitest";

import {
  base64url,
  encryptPayload,
  fromBase64url,
  generateVapidKeys,
  sendPush,
  vapidAuthorization,
  vapidPublicKeyObject,
} from "@/lib/push";

describe("message encryption (RFC 8291)", () => {
  it("reproduces the RFC's own worked example byte for byte", () => {
    /* RFC 8291, Appendix A. */
    const sender = createECDH("prime256v1");
    sender.setPrivateKey(fromBase64url("yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw"));

    const body = encryptPayload(
      Buffer.from("When I grow up, I want to be a watermelon"),
      {
        p256dh:
          "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4",
        auth: "BTBZMqHH6r4Tts7J_aSIgg",
      },
      { salt: fromBase64url("DGv6ra1nlYgDCS1FRnbzlw"), senderKeys: sender },
    );

    expect(base64url(body)).toBe(
      "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN",
    );
  });

  it("can be decrypted by the phone it was encrypted for, and only that one", () => {
    const phone = createECDH("prime256v1");
    phone.generateKeys();
    const auth = Buffer.from("0123456789abcdef");
    const message = JSON.stringify({ title: "Kërkesë e re", body: "Arta Krasniqi", url: "/" });

    const body = encryptPayload(Buffer.from(message), {
      p256dh: base64url(phone.getPublicKey()),
      auth: base64url(auth),
    });

    expect(decrypt(body, phone, auth)).toBe(message);
    expect(body.includes(Buffer.from("Arta"))).toBe(false);

    const stranger = createECDH("prime256v1");
    stranger.generateKeys();
    expect(() => decrypt(body, stranger, auth)).toThrow();
  });
});

describe("VAPID", () => {
  it("signs a token the push service can verify with the public key", () => {
    const keys = generateVapidKeys();
    const header = vapidAuthorization(
      "https://fcm.googleapis.com/fcm/send/abc",
      keys,
      "mailto:clinic@example.org",
      new Date("2026-12-01T10:00:00Z"),
    );

    const match = /^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/.exec(header);
    expect(match).not.toBeNull();
    const [, head, claims, signature, k] = match!;

    expect(k).toBe(keys.publicKey);
    expect(JSON.parse(fromBase64url(claims!).toString())).toEqual({
      aud: "https://fcm.googleapis.com",
      exp: Date.parse("2026-12-01T22:00:00Z") / 1000,
      sub: "mailto:clinic@example.org",
    });
    expect(
      verify(
        "sha256",
        Buffer.from(`${head}.${claims}`),
        { key: vapidPublicKeyObject(keys.publicKey), dsaEncoding: "ieee-p1363" },
        fromBase64url(signature!),
      ),
    ).toBe(true);
  });

  it("makes keys of the size browsers require", () => {
    const keys = generateVapidKeys();
    expect(fromBase64url(keys.publicKey)).toHaveLength(65);
    expect(fromBase64url(keys.publicKey)[0]).toBe(4);
    expect(fromBase64url(keys.privateKey)).toHaveLength(32);
  });

  /* About one key in 256 has a private scalar starting with a zero byte,
     which Node drops: such a key must still be 32 bytes, and still sign. */
  it("keeps a private key that starts with a zero byte at full length", () => {
    let keys = generateVapidKeys();
    for (let i = 0; i < 20_000; i += 1) {
      const ecdh = createECDH("prime256v1");
      ecdh.generateKeys();
      if (ecdh.getPrivateKey().length < 32) {
        keys = { publicKey: base64url(ecdh.getPublicKey()), privateKey: base64url(ecdh.getPrivateKey()) };
        break;
      }
    }
    expect(fromBase64url(keys.privateKey).length).toBeLessThan(32);

    /* A short key stored before this fix still signs. */
    const header = vapidAuthorization("https://fcm.googleapis.com/x", keys, "mailto:a@b.c");
    expect(header).toMatch(/^vapid t=/);

    /* And a new one never comes out short. */
    for (let i = 0; i < 2_000; i += 1) {
      expect(fromBase64url(generateVapidKeys().privateKey)).toHaveLength(32);
    }
  });
});

describe("sendPush", () => {
  const phone = createECDH("prime256v1");
  phone.generateKeys();
  const subscription = {
    endpoint: "https://web.push.apple.com/QGuQyavXutnMaMf",
    p256dh: base64url(phone.getPublicKey()),
    auth: base64url(Buffer.from("fedcba9876543210")),
  };
  const message = { title: "Mesazh i ri", body: "Blerim", url: "/messages" };
  const keys = generateVapidKeys();

  it("posts an encrypted, signed, urgent message", async () => {
    const fetchImpl = vi.fn(async () => new Response(null, { status: 201 }));
    const result = await sendPush(subscription, message, keys, "mailto:a@b.org", fetchImpl as unknown as typeof fetch);

    expect(result).toEqual({ ok: true });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(url).toBe(subscription.endpoint);
    expect(headers["Content-Encoding"]).toBe("aes128gcm");
    expect(headers.Urgency).toBe("high");
    expect(headers.Authorization).toMatch(/^vapid t=.+, k=/);
    expect(
      JSON.parse(decrypt(Buffer.from(init.body as Uint8Array), phone, fromBase64url(subscription.auth))),
    ).toEqual(message);
  });

  it("reports a subscription the push service no longer knows as gone", async () => {
    for (const status of [404, 410]) {
      const fetchImpl = vi.fn(async () => new Response(null, { status }));
      expect(
        await sendPush(subscription, message, keys, "mailto:a@b.org", fetchImpl as unknown as typeof fetch),
      ).toEqual({ ok: false, gone: true, status });
    }
  });

  it("turns other failures into a result rather than an exception", async () => {
    const failing = vi.fn(async () => new Response(null, { status: 500 }));
    expect(await sendPush(subscription, message, keys, "mailto:a@b.org", failing as unknown as typeof fetch)).toEqual({
      ok: false,
      gone: false,
      status: 500,
    });
    const offline = vi.fn(async () => {
      throw new Error("offline");
    });
    expect(
      await sendPush(subscription, message, keys, "mailto:a@b.org", offline as unknown as typeof fetch),
    ).toMatchObject({ ok: false, gone: false, status: null });
  });
});

/** What the phone does on receipt: the receiving half of RFC 8291. */
function decrypt(body: Buffer, phone: ReturnType<typeof createECDH>, auth: Buffer): string {
  const salt = body.subarray(0, 16);
  const idLength = body[20]!;
  const senderPublic = body.subarray(21, 21 + idLength);
  const ciphertext = body.subarray(21 + idLength);

  const hmac = (key: Buffer, data: Buffer) => createHmac("sha256", key).update(data).digest();
  const hkdf = (s: Buffer, ikm: Buffer, info: Buffer, length: number) =>
    hmac(hmac(s, ikm), Buffer.concat([info, Buffer.from([1])])).subarray(0, length);

  const shared = phone.computeSecret(senderPublic);
  const ikm = hkdf(
    auth,
    shared,
    Buffer.concat([Buffer.from("WebPush: info\0"), phone.getPublicKey(), senderPublic]),
    32,
  );
  const key = hkdf(salt, ikm, Buffer.from("Content-Encoding: aes128gcm\0"), 16);
  const nonce = hkdf(salt, ikm, Buffer.from("Content-Encoding: nonce\0"), 12);

  const decipher = createDecipheriv("aes-128-gcm", key, nonce);
  decipher.setAuthTag(ciphertext.subarray(ciphertext.length - 16));
  const plain = Buffer.concat([
    decipher.update(ciphertext.subarray(0, ciphertext.length - 16)),
    decipher.final(),
  ]);
  /* Strip the record delimiter. */
  return plain.subarray(0, plain.lastIndexOf(2)).toString();
}
