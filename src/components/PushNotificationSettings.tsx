import { useState } from "react";
import { Bell, BellOff, Smartphone, AlertCircle, Loader2, Send } from "lucide-react";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { Section, Row, RowIcon } from "@/ios/ui";

export function PushNotificationSettings() {
  const {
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
  } = usePushNotifications();

  const [testing, setTesting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const toggle = async () => {
    setMsg(null);
    try {
      if (isSubscribed) {
        await unsubscribe();
        setMsg("Notifications turned off.");
      } else {
        await subscribe();
        setMsg("Notifications enabled.");
      }
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  const test = async () => {
    setTesting(true);
    setMsg(null);
    try {
      const r = await sendTest();
      setMsg(`Test sent to ${r.sent}/${r.total} device(s).`);
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setTesting(false);
    }
  };

  // Not configured on the server yet
  if (!hasVapidKey) {
    return (
      <Section header="Push notifications" footer="Push notifications need VAPID keys. Ask the developer to paste them in project secrets.">
        <Row
          leading={<RowIcon icon={AlertCircle} tint="var(--ios-orange)" />}
          title="Not configured yet"
          subtitle="Waiting for VAPID keys"
        />
      </Section>
    );
  }

  if (isiOS && !isPWA) {
    return (
      <Section header="Push notifications" footer="Tap the Share button in Safari, then 'Add to Home Screen' and open the app from your home screen to enable notifications.">
        <Row
          leading={<RowIcon icon={Smartphone} tint="var(--ios-blue)" />}
          title="Install the app first"
          subtitle="Push requires PWA install on iOS"
        />
      </Section>
    );
  }

  if (!isSupported) {
    return (
      <Section header="Push notifications">
        <Row
          leading={<RowIcon icon={AlertCircle} tint="var(--ios-gray)" />}
          title="Not supported"
          subtitle="This browser doesn't support push"
        />
      </Section>
    );
  }

  if (permission === "denied") {
    return (
      <Section header="Push notifications" footer="You blocked notifications for this site. Update your browser settings to allow them.">
        <Row
          leading={<RowIcon icon={BellOff} tint="var(--ios-accent)" />}
          title="Permission denied"
        />
      </Section>
    );
  }

  return (
    <Section header="Push notifications" footer={msg ?? undefined}>
      <Row
        leading={<RowIcon icon={isSubscribed ? Bell : BellOff} tint={isSubscribed ? "var(--ios-green)" : "var(--ios-gray)"} />}
        title={isSubscribed ? "Notifications on" : "Turn on notifications"}
        subtitle={isSubscribed ? "Order updates and offers" : "Get order updates & deals"}
        trailing={
          isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[var(--ios-label-secondary)]" />
          ) : (
            <span className="text-[15px] font-medium text-[var(--ios-accent)]">
              {isSubscribed ? "Turn off" : "Enable"}
            </span>
          )
        }
        onClick={toggle}
      />
      {isSubscribed && (
        <Row
          leading={<RowIcon icon={Send} tint="var(--ios-blue)" />}
          title="Send test notification"
          trailing={
            testing ? (
              <Loader2 className="w-4 h-4 animate-spin text-[var(--ios-label-secondary)]" />
            ) : (
              <span className="text-[15px] font-medium text-[var(--ios-accent)]">Send</span>
            )
          }
          onClick={test}
        />
      )}
    </Section>
  );
}
