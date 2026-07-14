import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Clock, ChevronRight } from "lucide-react";
import { Phone, NavBar, LargeTitle, TabBar, Page, Segmented, Card } from "@/ios/ui";
import { PIZZAS } from "@/ios/data";

export const Route = createFileRoute("/orders")({ component: OrdersPage });

type Order = { id: string; status: string; eta?: string; items: typeof PIZZAS; total: number; to: string };
const ACTIVE: Order[] = [
  { id: "A-2831", status: "Out for delivery", eta: "12 min", items: [PIZZAS[0], PIZZAS[2]], total: 39.0, to: "/tracking" },
];
const PAST: Order[] = [
  { id: "A-2814", status: "Delivered · Tue", items: [PIZZAS[1]], total: 21.5, to: "/review" },
  { id: "A-2790", status: "Delivered · Sat", items: [PIZZAS[3], PIZZAS[0]], total: 47.5, to: "/review" },
  { id: "A-2755", status: "Delivered · Sep 28", items: [PIZZAS[2]], total: 26.0, to: "/review" },
];

function OrdersPage() {
  const [tab, setTab] = useState<"active" | "past">("active");
  const list = tab === "active" ? ACTIVE : PAST;

  return (
    <Phone>
      <NavBar />
      <Page>
        <LargeTitle title="Orders" />
        <div className="px-4 pb-4">
          <Segmented value={tab} onChange={setTab} options={[{ value: "active", label: "Active" }, { value: "past", label: "Past" }]} />
        </div>

        <div className="px-4 space-y-3">
          {list.length === 0 && (
            <div className="text-center pt-16 text-[15px] text-[var(--ios-label-secondary)]">No orders yet.</div>
          )}
          {list.map((o) => (
            <Link key={o.id} to={o.to} className="block ios-press-scale">
              <Card>
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {tab === "active" ? (
                        <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--ios-green)]">
                          <Clock className="w-[14px] h-[14px]" strokeWidth={2.5} /> {o.status} · {"eta" in o ? o.eta : ""}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--ios-label-secondary)]">
                          <CheckCircle2 className="w-[14px] h-[14px]" strokeWidth={2.5} /> {o.status}
                        </span>
                      )}
                    </div>
                    <ChevronRight className="w-[18px] h-[18px] text-[var(--ios-label-tertiary)]" strokeWidth={2.5} />
                  </div>

                  <div className="mt-3 flex gap-2">
                    {o.items.map((i) => (
                      <img key={i.id} src={i.image} alt={i.name} className="w-14 h-14 rounded-[10px] object-cover" />
                    ))}
                    <div className="flex-1 flex flex-col justify-between pl-1">
                      <div className="text-[15px] font-semibold text-[var(--ios-label)] line-clamp-1">
                        {o.items.map((i) => i.name).join(", ")}
                      </div>
                      <div className="text-[13px] text-[var(--ios-label-secondary)]">Order #{o.id} · ${o.total.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </Page>
      <TabBar />
    </Phone>
  );
}
