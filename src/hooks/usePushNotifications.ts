import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// Public VAPID key. Safe to expose. Provided via VITE_VAPID_PUBLIC_KEY once
// the user pastes their key pair as project secrets.
const VAPID_PUBLIC_KEY =
  (import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined) ?? "";

const DEVICE_KEY = "pietros.push.device_id";

function getDeviceId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export function usePushNotifications() {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission | "default">(
    "default",
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isiOS, setIsiOS] = useState(false);
  const [isPWA, setIsPWA] = useState(false);
  const [hasVapidKey, setHasVapidKey] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const iOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) &&
      // @ts-expect-error MSStream on iOS webviews
      !window.MSStream;
    const pwa =
      window.matchMedia("(display-mode: standalone)").matches ||
      // @ts-expect-error standalone is a legacy iOS Safari flag
      window.navigator.standalone === true;
    setIsiOS(iOS);
    setIsPWA(pwa);
    setHasVapidKey(!!VAPID_PUBLIC_KEY);

    const hasSW = "serviceWorker" in navigator;
    const hasPM = "PushManager" in window;
    const hasNotif = "Notification" in window;
    // iOS requires PWA install for Web Push.
    setIsSupported(hasSW && hasPM && hasNotif && (!iOS || pwa));

    if ("Notification" in window) setPermission(Notification.permission);

    (async () => {
      if (!hasSW) return;
      const reg = await navigator.serviceWorker.getRegistration("/sw-push.js");
      const sub = await reg?.pushManager.getSubscription();
      setIsSubscribed(!!sub);
    })().catch(() => {});
  }, []);

  const subscribe = useCallback(async () => {
    if (!VAPID_PUBLIC_KEY)
      throw new Error("Push notifications are not configured yet.");
    if (!isSupported) throw new Error("Push notifications are not supported.");

    setIsLoading(true);
    try {
      const perm = await Notification.requestPermission();
      setPermission(perm);
      if (perm !== "granted") throw new Error("Notification permission denied.");

      const registration = await navigator.serviceWorker.register("/sw-push.js", {
        scope: "/",
      });
      await navigator.serviceWorker.ready;

      const applicationServerKey = urlBase64ToUint8Array(VAPID_PUBLIC_KEY);
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey.buffer as ArrayBuffer,
      });

      const p256dhKey = subscription.getKey("p256dh");
      const authKey = subscription.getKey("auth");
      if (!p256dhKey || !authKey) throw new Error("Missing subscription keys.");
      const p256dh = btoa(String.fromCharCode(...new Uint8Array(p256dhKey)));
      const auth = btoa(String.fromCharCode(...new Uint8Array(authKey)));

      const device_id = getDeviceId();

      // Delete any prior row with the same endpoint (UNIQUE) before insert.
      await supabase
        .from("push_subscriptions")
        .delete()
        .eq("endpoint", subscription.endpoint);

      const { error } = await supabase.from("push_subscriptions").insert({
        device_id,
        endpoint: subscription.endpoint,
        p256dh,
        auth,
        user_agent: navigator.userAgent,
      });
      if (error) throw error;
      setIsSubscribed(true);
    } finally {
      setIsLoading(false);
    }
  }, [isSupported]);

  const unsubscribe = useCallback(async () => {
    setIsLoading(true);
    try {
      const reg = await navigator.serviceWorker.getRegistration("/sw-push.js");
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await sub.unsubscribe();
        await supabase
          .from("push_subscriptions")
          .delete()
          .eq("endpoint", sub.endpoint);
      }
      setIsSubscribed(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendTest = useCallback(async () => {
    const device_id = getDeviceId();
    const res = await fetch("/api/public/send-push", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        device_id,
        payload: {
          title: "Pietro's Pizzeria 🍕",
          body: "Push notifications are working!",
          url: "/",
        },
      }),
    });
    if (!res.ok) throw new Error(`Test failed: ${res.status}`);
    return res.json() as Promise<{ sent: number; total: number }>;
  }, []);

  return {
    isSupported,
    isSubscribed,
    permission,
    isLoading,
    isiOS,
    isPWA,
    hasVapidKey,
    subscribe,
    unsubscribe,
    sendTest,
  };
}
