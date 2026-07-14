/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { createFileRoute } from "@tanstack/react-router";

// ---- Encoding helpers -------------------------------------------------------
function base64UrlToUint8Array(input: string): Uint8Array {
  const cleaned = input.replace(/=+$/g, "");
  const base64 = cleaned.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(base64 + padding);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function uint8ArrayToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// ---- VAPID JWT (ES256, RFC 8292) --------------------------------------------
async function generateVapidJWT(
  endpoint: string,
  vapidPrivateKey: string,
  vapidPublicKey: string,
  subject: string,
): Promise<string> {
  const audience = new URL(endpoint).origin;
  const header = { typ: "JWT", alg: "ES256" };
  const now = Math.floor(Date.now() / 1000);
  const payload = { aud: audience, exp: now + 12 * 60 * 60, sub: subject };

  const h = uint8ArrayToBase64Url(new TextEncoder().encode(JSON.stringify(header)));
  const p = uint8ArrayToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const unsigned = `${h}.${p}`;

  const publicBytes = base64UrlToUint8Array(vapidPublicKey);
  const key = await crypto.subtle.importKey(
    "jwk",
    {
      kty: "EC",
      crv: "P-256",
      d: vapidPrivateKey,
      x: uint8ArrayToBase64Url(publicBytes.slice(1, 33)),
      y: uint8ArrayToBase64Url(publicBytes.slice(33, 65)),
    },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  const sig = new Uint8Array(
    await crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      key,
      new TextEncoder().encode(unsigned),
    ),
  );
  return `${unsigned}.${uint8ArrayToBase64Url(sig)}`;
}

// ---- HKDF (RFC 5869) --------------------------------------------------------
async function hkdf(
  salt: Uint8Array,
  ikm: Uint8Array,
  info: Uint8Array,
  length: number,
): Promise<Uint8Array> {
  const saltBytes = salt.length > 0 ? salt : new Uint8Array(32);
  const saltKey = await crypto.subtle.importKey(
    "raw",
    saltBytes.buffer as ArrayBuffer,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const prk = new Uint8Array(
    await crypto.subtle.sign("HMAC", saltKey, ikm.buffer as ArrayBuffer),
  );
  const prkKey = await crypto.subtle.importKey(
    "raw",
    prk.buffer as ArrayBuffer,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const hashLen = 32;
  const n = Math.ceil(length / hashLen);
  let t = new Uint8Array(0);
  const okm = new Uint8Array(n * hashLen);
  for (let i = 0; i < n; i++) {
    const input = new Uint8Array(t.length + info.length + 1);
    input.set(t, 0);
    input.set(info, t.length);
    input[input.length - 1] = i + 1;
    t = new Uint8Array(
      await crypto.subtle.sign("HMAC", prkKey, input.buffer as ArrayBuffer),
    );
    okm.set(t, i * hashLen);
  }
  return okm.slice(0, length);
}

// ---- aes128gcm encryption (RFC 8291 / RFC 8188) -----------------------------
async function encryptPayload(
  payload: string,
  subscriberPublicKey: Uint8Array,
  subscriberAuth: Uint8Array,
) {
  const serverKeyPair = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveBits"],
  );
  const serverPublicKey = new Uint8Array(
    await crypto.subtle.exportKey("raw", serverKeyPair.publicKey),
  );
  const subscriberKey = await crypto.subtle.importKey(
    "raw",
    subscriberPublicKey.buffer as ArrayBuffer,
    { name: "ECDH", namedCurve: "P-256" },
    false,
    [],
  );
  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "ECDH", public: subscriberKey },
      serverKeyPair.privateKey,
      256,
    ),
  );

  const salt = crypto.getRandomValues(new Uint8Array(16));

  const webPushInfo = new TextEncoder().encode("WebPush: info\0");
  const keyInfo = new Uint8Array(
    webPushInfo.length + subscriberPublicKey.length + serverPublicKey.length,
  );
  keyInfo.set(webPushInfo, 0);
  keyInfo.set(subscriberPublicKey, webPushInfo.length);
  keyInfo.set(serverPublicKey, webPushInfo.length + subscriberPublicKey.length);
  const ikm = await hkdf(subscriberAuth, sharedSecret, keyInfo, 32);

  const cek = await hkdf(
    salt,
    ikm,
    new TextEncoder().encode("Content-Encoding: aes128gcm\0"),
    16,
  );
  const nonce = await hkdf(
    salt,
    ikm,
    new TextEncoder().encode("Content-Encoding: nonce\0"),
    12,
  );

  const pb = new TextEncoder().encode(payload);
  const padded = new Uint8Array(pb.length + 1);
  padded.set(pb);
  padded[pb.length] = 2;

  const aesKey = await crypto.subtle.importKey(
    "raw",
    cek.buffer as ArrayBuffer,
    { name: "AES-GCM" },
    false,
    ["encrypt"],
  );
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: nonce.buffer as ArrayBuffer },
      aesKey,
      padded.buffer as ArrayBuffer,
    ),
  );

  const rs = 4096;
  const encrypted = new Uint8Array(16 + 4 + 1 + serverPublicKey.length + ciphertext.length);
  let o = 0;
  encrypted.set(salt, o);
  o += 16;
  encrypted[o++] = (rs >>> 24) & 0xff;
  encrypted[o++] = (rs >>> 16) & 0xff;
  encrypted[o++] = (rs >>> 8) & 0xff;
  encrypted[o++] = rs & 0xff;
  encrypted[o++] = serverPublicKey.length;
  encrypted.set(serverPublicKey, o);
  o += serverPublicKey.length;
  encrypted.set(ciphertext, o);
  return encrypted;
}

// ---- CORS -------------------------------------------------------------------
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
} as const;

export const Route = createFileRoute("/api/public/send-push")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as {
            device_id?: string;
            payload?: { title?: string; body?: string; url?: string; icon?: string };
          };
          if (!body?.device_id || !body?.payload) {
            return new Response(
              JSON.stringify({ error: "device_id and payload required" }),
              { status: 400, headers: { "Content-Type": "application/json", ...CORS } },
            );
          }

          const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
          const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
          const vapidSubject = process.env.VAPID_SUBJECT || "mailto:hello@pietros.local";
          if (!vapidPublicKey || !vapidPrivateKey) {
            return new Response(
              JSON.stringify({ error: "VAPID keys not configured" }),
              { status: 500, headers: { "Content-Type": "application/json", ...CORS } },
            );
          }

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: subs, error } = await supabaseAdmin
            .from("push_subscriptions")
            .select("*")
            .eq("device_id", body.device_id);
          if (error) throw error;
          if (!subs || subs.length === 0) {
            return new Response(
              JSON.stringify({ sent: 0, total: 0 }),
              { status: 200, headers: { "Content-Type": "application/json", ...CORS } },
            );
          }

          const notif = JSON.stringify({
            title: body.payload.title ?? "Pietro's Pizzeria",
            body: body.payload.body ?? "You have a new notification",
            icon: body.payload.icon ?? "/icon-192.png",
            badge: "/icon-192.png",
            url: body.payload.url ?? "/",
          });

          let sent = 0;
          for (const s of subs) {
            try {
              const encrypted = await encryptPayload(
                notif,
                base64UrlToUint8Array(s.p256dh),
                base64UrlToUint8Array(s.auth),
              );
              const jwt = await generateVapidJWT(
                s.endpoint,
                vapidPrivateKey,
                vapidPublicKey,
                vapidSubject,
              );
              const buf = encrypted.buffer.slice(
                encrypted.byteOffset,
                encrypted.byteOffset + encrypted.byteLength,
              ) as ArrayBuffer;
              const res = await fetch(s.endpoint, {
                method: "POST",
                headers: {
                  "Content-Type": "application/octet-stream",
                  "Content-Encoding": "aes128gcm",
                  "Content-Length": encrypted.length.toString(),
                  TTL: "86400",
                  Authorization: `vapid t=${jwt}, k=${vapidPublicKey}`,
                },
                body: buf,
              });
              if (res.ok || res.status === 201) sent++;
              else if (res.status === 404 || res.status === 410) {
                await supabaseAdmin
                  .from("push_subscriptions")
                  .delete()
                  .eq("id", s.id);
              }
            } catch (err) {
              console.error("[send-push] delivery error", err);
            }
          }
          return new Response(
            JSON.stringify({ sent, total: subs.length }),
            { status: 200, headers: { "Content-Type": "application/json", ...CORS } },
          );
        } catch (err) {
          console.error("[send-push] handler error", err);
          const msg = err instanceof Error ? err.message : "Internal server error";
          return new Response(
            JSON.stringify({ error: msg }),
            { status: 500, headers: { "Content-Type": "application/json", ...CORS } },
          );
        }
      },
    },
  },
});
