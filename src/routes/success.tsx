import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { z } from "zod";
import { Phone, PrimaryButton, SecondaryButton } from "@/ios/ui";

export const Route = createFileRoute("/success")({
  component: SuccessPage,
  validateSearch: z.object({
    orderId: z.string().optional(),
    num: z.number().optional(),
  }).parse,
});

function SuccessPage() {
  const { orderId, num } = Route.useSearch();
  return (
    <Phone>
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-6">
        <div className="w-24 h-24 rounded-full bg-[var(--ios-green)]/15 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-[var(--ios-green)] flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-white" strokeWidth={2.5} />
          </div>
        </div>
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.4px]">Order placed</h1>
          <p className="mt-2 text-[15px] leading-[22px] text-[var(--ios-label-secondary)]">
            Pietro's kitchen is firing up your pizzas. We'll notify you when your courier is on the way.
          </p>
        </div>
        <div className="rounded-[16px] bg-[var(--ios-surface)] w-full p-4 text-left">
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-[var(--ios-label-secondary)]">Order number</span>
            <span className="text-[15px] font-semibold">#{num ?? "—"}</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[13px] text-[var(--ios-label-secondary)]">Estimated arrival</span>
            <span className="text-[15px] font-semibold">7:12 PM · 30 min</span>
          </div>
        </div>
      </div>
      <div
        className="px-4 pt-3 space-y-2 w-full"
        style={{ paddingBottom: "max(env(safe-area-inset-bottom), 16px)" }}
      >
        <Link to="/tracking" search={{ orderId } as any} className="block"><PrimaryButton>Track order</PrimaryButton></Link>
        <Link to="/" className="block"><SecondaryButton>Back to home</SecondaryButton></Link>
      </div>
    </Phone>
  );
}
