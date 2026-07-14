import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MapPin, ChevronRight, Apple, CreditCard, Circle, CheckCircle2, Minus, Plus } from "lucide-react";
import { Phone, NavBar, Page, Section, Row, RowIcon } from "@/ios/ui";
import { useMenu } from "@/hooks/useMenu";
import { placeOrder } from "@/lib/orders.functions";

export const Route = createFileRoute("/checkout")({ component: CheckoutPage });

function CheckoutPage() {
  const router = useRouter();
  const { items: PIZZAS } = useMenu();
  const [pay, setPay] = useState<"apple" | "card">("apple");
  const demoItems = useMemo(
    () => (PIZZAS[0] && PIZZAS[1]
      ? [
          { p: PIZZAS[0], qty: 1, size: `Large 14"` },
          { p: PIZZAS[1], qty: 1, size: `Medium 12"` },
        ]
      : []),
    [PIZZAS],
  );
  const [items, setItems] = useState<Array<{ p: (typeof PIZZAS)[number]; qty: number; size: string }>>([]);
  const cartItems = items.length ? items : demoItems;
  const subtotal = cartItems.reduce((s, i) => s + i.p.price * i.qty, 0);
  const delivery = 3.99;
  const tax = subtotal * 0.09;
  const total = subtotal + delivery + tax;

  const call = useServerFn(placeOrder);
  const mutation = useMutation({
    mutationFn: async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        router.navigate({ to: "/auth" as any });
        throw new Error("Sign in to place your order");
      }
      const payload = {
        type: "delivery" as const,
        items: cartItems.map((it) => ({
          menu_item_id: it.p.id,
          qty: it.qty,
          unit_price_client: it.p.price,
          options: {},
          options_labels: [it.size].filter(Boolean),
          notes: null,
        })),
        notes: null,
        tip: 0,
        address_snapshot: { line1: "123 Main St", city: "Roscoe", state: "IL", zip: "61073" },
        idempotency_key: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      };
      return call({ data: payload });
    },
    onSuccess: (order: any) => {
      router.navigate({ to: "/success", search: { orderId: order.id, num: order.order_number } as any });
    },
  });

  return (
    <Phone>
      <NavBar title="Checkout" showBack />
      <Page hasTabBar={false}>
        <div className="pt-3" />

        {/* Items */}
        <Section header="Order Summary">
          {cartItems.map((it, idx) => (
            <div key={it.p.id} className={`flex items-center gap-3 pl-3 pr-4 py-3 ${idx < items.length - 1 ? "ios-hairline" : ""}`}>
              <img src={it.p.image} className="w-14 h-14 rounded-[10px] object-cover" alt={it.p.name} />
              <div className="flex-1 min-w-0">
                <div className="text-[16px] font-semibold truncate">{it.p.name}</div>
                <div className="text-[13px] text-[var(--ios-label-secondary)]">{it.size}</div>
              </div>
              <div className="flex items-center gap-2 h-8 px-1 rounded-full bg-[var(--ios-fill)]">
                <button
                  onClick={() => setItems((prev) => prev.map((x, i) => i === idx ? { ...x, qty: Math.max(1, x.qty - 1) } : x))}
                  className="w-6 h-6 rounded-full bg-[var(--ios-surface)] flex items-center justify-center"
                  aria-label="Decrease"
                ><Minus className="w-3 h-3" strokeWidth={3} /></button>
                <span className="text-[14px] font-semibold w-4 text-center">{it.qty}</span>
                <button
                  onClick={() => setItems((prev) => prev.map((x, i) => i === idx ? { ...x, qty: x.qty + 1 } : x))}
                  className="w-6 h-6 rounded-full bg-[var(--ios-accent)] text-white flex items-center justify-center"
                  aria-label="Increase"
                ><Plus className="w-3 h-3" strokeWidth={3} /></button>
              </div>
              <span className="text-[15px] font-semibold w-14 text-right">${(it.p.price * it.qty).toFixed(2)}</span>
            </div>
          ))}
        </Section>

        <Section header="Delivery">
          <Row
            leading={<RowIcon icon={MapPin} tint="var(--ios-accent)" />}
            title="123 Main St, Apt 4B"
            subtitle="Brooklyn, NY 11201"
            trailing={<span className="text-[15px] text-[var(--ios-accent)] font-medium">Change</span>}
            onClick={() => {}}
          />
          <div className="pl-4 pr-4 py-3">
            <div className="text-[13px] font-normal text-[var(--ios-label-secondary)] mb-1.5">Delivery instructions</div>
            <textarea
              rows={2}
              placeholder="e.g. Leave at door"
              className="w-full bg-transparent outline-none text-[15px] resize-none placeholder:text-[var(--ios-label-tertiary)]"
            />
          </div>
        </Section>

        <Section header="Payment">
          <PaymentRow icon={Apple} label="Apple Pay" active={pay === "apple"} onClick={() => setPay("apple")} />
          <PaymentRow icon={CreditCard} label="Visa · 4242" active={pay === "card"} onClick={() => setPay("card")} />
        </Section>

        <Section header="Total">
          <Line label="Subtotal" value={subtotal} />
          <Line label="Delivery fee" value={delivery} />
          <Line label="Estimated tax" value={tax} />
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-[17px] font-semibold">Total</span>
            <span className="text-[22px] font-bold text-[var(--ios-label)]">${total.toFixed(2)}</span>
          </div>
        </Section>
      </Page>

      <div
        className="fixed left-1/2 -translate-x-1/2 bottom-0 w-full max-w-[430px] z-40 px-4 pt-3 backdrop-blur-2xl bg-[var(--ios-chrome)] border-t border-[var(--ios-chrome-border)]"
        style={{ paddingBottom: "max(env(safe-area-inset-bottom), 12px)", WebkitBackdropFilter: "saturate(180%) blur(24px)" }}
      >
        <button
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending || cartItems.length === 0}
          className="flex items-center justify-between w-full h-[54px] rounded-[16px] bg-[var(--ios-label)] text-[var(--ios-bg-elevated)] px-5 ios-press-scale disabled:opacity-60"
        >
          <span className="text-[17px] font-semibold">
            {mutation.isPending ? "Placing…" : "Place order"}
          </span>
          <span className="text-[17px] font-semibold">${total.toFixed(2)}</span>
        </button>
        {mutation.error ? (
          <div className="text-[13px] text-[var(--ios-red)] pt-2 text-center">
            {(mutation.error as Error).message}
          </div>
        ) : null}
      </div>
    </Phone>
  );
}

function Line({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 ios-hairline">
      <span className="text-[15px] text-[var(--ios-label-secondary)]">{label}</span>
      <span className="text-[15px] text-[var(--ios-label)]">${value.toFixed(2)}</span>
    </div>
  );
}

function PaymentRow({ icon: Icon, label, active, onClick }: { icon: any; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full flex items-center gap-3 pl-4 pr-4 py-3 ios-row-press ios-hairline last:shadow-none">
      <Icon className="w-6 h-6 text-[var(--ios-label)]" strokeWidth={1.8} />
      <span className="flex-1 text-left text-[17px]">{label}</span>
      {active ? (
        <CheckCircle2 className="w-6 h-6 text-[var(--ios-accent)]" strokeWidth={2.2} />
      ) : (
        <Circle className="w-6 h-6 text-[var(--ios-label-tertiary)]" strokeWidth={1.8} />
      )}
    </button>
  );
}
