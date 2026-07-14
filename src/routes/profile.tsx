import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  MapPin, CreditCard, Bell, Gift, HelpCircle, Shield, LogOut, ChevronRight,
  Moon, Globe,
} from "lucide-react";
import { Phone, NavBar, LargeTitle, TabBar, Page, Section, Row, RowIcon } from "@/ios/ui";
import { PushNotificationSettings } from "@/components/PushNotificationSettings";

export const Route = createFileRoute("/profile")({ component: ProfilePage });

function ProfilePage() {
  const [notif, setNotif] = useState(true);
  const [dark, setDark] = useState(false);

  return (
    <Phone>
      <NavBar />
      <Page>
        <LargeTitle title="Profile" />

        {/* Identity card */}
        <div className="px-4 mb-6">
          <div className="rounded-[16px] bg-[var(--ios-surface)] p-4 flex items-center gap-4">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAwUciwL3VEKAYXYlNcVlAZ-PcYii3YAq8cyNpOyl1llSs8j_X9vfcQFJF7hrlLL6HECed4ulByrHdBZV9wlgRtwXnPUTjwLj7q4E0-nVy8y5kyxwOkKZb8pnEWaX76FJQ30AUTyCY3lwrRFZ43NuyHmGlIlz5idoEZ96t8DD44CDO4Gu2DeBTpW9zhs8IQJ3L1Y3e3lBNRMTzYHbIMVvNCRP871vDlFBIUTbpTrWt-NfHRwfJVmaTHVg"
              alt="Pietro"
              className="w-16 h-16 rounded-full object-cover"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[20px] font-semibold text-[var(--ios-label)] truncate">Pietro Marino</div>
              <div className="text-[15px] text-[var(--ios-label-secondary)] truncate">pietro@example.com</div>
            </div>
            <ChevronRight className="w-[18px] h-[18px] text-[var(--ios-label-tertiary)]" strokeWidth={2.5} />
          </div>
        </div>

        <Section header="Account">
          <Row leading={<RowIcon icon={MapPin} tint="var(--ios-accent)" />} title="Addresses" chevron onClick={() => {}} />
          <Row leading={<RowIcon icon={CreditCard} tint="var(--ios-blue)" />} title="Payment methods" chevron onClick={() => {}} />
          <Row leading={<RowIcon icon={Gift} tint="var(--ios-pink)" />} title="Promotions" trailing={<span className="text-[13px] font-semibold bg-[var(--ios-accent)] text-white px-1.5 rounded-full">3</span>} chevron onClick={() => {}} />
        </Section>

        <PushNotificationSettings />

        <Section header="Preferences">
          <Row
            leading={<RowIcon icon={Bell} tint="var(--ios-orange)" />}
            title="In-app notifications"
            trailing={<Switch on={notif} onChange={setNotif} />}
          />
          <Row
            leading={<RowIcon icon={Moon} tint="#5856D6" />}
            title="Dark appearance"
            trailing={<Switch on={dark} onChange={setDark} />}
          />
          <Row leading={<RowIcon icon={Globe} tint="var(--ios-green)" />} title="Language" trailing={<span>English</span>} chevron onClick={() => {}} />
        </Section>

        <Section header="Support">
          <Row leading={<RowIcon icon={HelpCircle} tint="var(--ios-gray)" />} title="Help center" chevron onClick={() => {}} />
          <Row leading={<RowIcon icon={Shield} tint="var(--ios-gray)" />} title="Privacy" chevron onClick={() => {}} />
        </Section>

        <Section>
          <Row leading={<RowIcon icon={LogOut} tint="var(--ios-accent)" />} title="Sign out" destructive centered onClick={() => {}} />
        </Section>

        <div className="text-center text-[12px] text-[var(--ios-label-tertiary)] pb-4">Pietro's · v26.0</div>
      </Page>
      <TabBar />
    </Phone>
  );
}

function Switch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`relative w-[51px] h-[31px] rounded-full transition-colors ${on ? "bg-[var(--ios-green)]" : "bg-[var(--ios-gray-4)]"}`}
      role="switch"
      aria-checked={on}
    >
      <span className={`absolute top-[2px] left-[2px] w-[27px] h-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,0.15),0_3px_1px_rgba(0,0,0,0.06)] transition-transform ${on ? "translate-x-[20px]" : ""}`} />
    </button>
  );
}
