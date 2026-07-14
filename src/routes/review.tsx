import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Star } from "lucide-react";
import { Phone, NavBar, Page, PrimaryButton } from "@/ios/ui";
import { PIZZAS } from "@/ios/data";

export const Route = createFileRoute("/review")({ component: ReviewPage });

const TAGS = ["Delicious", "On time", "Well packed", "Hot", "Fresh", "Generous portion"];

function ReviewPage() {
  const router = useRouter();
  const p = PIZZAS[1];
  const [rating, setRating] = useState(5);
  const [selected, setSelected] = useState<Set<string>>(new Set(["Delicious", "On time"]));
  const [note, setNote] = useState("");

  return (
    <Phone>
      <NavBar title="Rate your order" showBack />
      <Page hasTabBar={false}>
        <div className="px-4 pt-6 flex flex-col items-center text-center">
          <img src={p.image} alt={p.name} className="w-24 h-24 rounded-[20px] object-cover" />
          <h1 className="mt-4 text-[22px] font-bold tracking-[-0.3px]">{p.name}</h1>
          <p className="text-[15px] text-[var(--ios-label-secondary)]">How was it?</p>

          <div className="mt-5 flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setRating(n)} className="ios-press-scale p-1">
                <Star
                  className={`w-9 h-9 ${n <= rating ? "fill-[var(--ios-orange)] text-[var(--ios-orange)]" : "text-[var(--ios-label-tertiary)]"}`}
                  strokeWidth={1.5}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 pt-8">
          <div className="text-[13px] font-normal uppercase tracking-[0.4px] text-[var(--ios-label-secondary)] pl-4 pb-2">
            What went well
          </div>
          <div className="flex flex-wrap gap-2 px-1">
            {TAGS.map((t) => {
              const on = selected.has(t);
              return (
                <button
                  key={t}
                  onClick={() => setSelected((prev) => {
                    const next = new Set(prev);
                    next.has(t) ? next.delete(t) : next.add(t);
                    return next;
                  })}
                  className={`h-9 px-4 rounded-full text-[14px] font-semibold ios-press ${
                    on ? "bg-[var(--ios-accent)] text-white" : "bg-[var(--ios-fill)] text-[var(--ios-label)]"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-4 pt-6">
          <div className="text-[13px] font-normal uppercase tracking-[0.4px] text-[var(--ios-label-secondary)] pl-4 pb-2">
            Add a note (optional)
          </div>
          <textarea
            rows={4}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Tell Pietro what you loved…"
            className="w-full rounded-[12px] bg-[var(--ios-surface)] p-4 text-[15px] outline-none resize-none placeholder:text-[var(--ios-label-tertiary)]"
          />
        </div>
      </Page>

      <div
        className="fixed left-1/2 -translate-x-1/2 bottom-0 w-full max-w-[430px] z-40 px-4 pt-3 backdrop-blur-2xl bg-[var(--ios-chrome)] border-t border-[var(--ios-chrome-border)]"
        style={{ paddingBottom: "max(env(safe-area-inset-bottom), 12px)", WebkitBackdropFilter: "saturate(180%) blur(24px)" }}
      >
        <PrimaryButton onClick={() => router.navigate({ to: "/orders" })}>Submit review</PrimaryButton>
      </div>
    </Phone>
  );
}
