import { createFileRoute, useRouter, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { Heart, ChevronLeft, Star, Minus, Plus, Clock, Check } from "lucide-react";
import { motion } from "motion/react";
import { Phone } from "@/ios/ui";
import { useMenu, type MenuItem } from "@/hooks/useMenu";
import { findMenuItem } from "@/lib/menu-items";
import { getOptionsFor, priceFor } from "@/ios/options";

const productSearchSchema = z.object({
  id: z.string().optional(),
});

export const Route = createFileRoute("/product")({
  component: ProductPage,
  validateSearch: productSearchSchema,
});

function ProductPage() {
  const { id } = Route.useSearch();
  const router = useRouter();
  const { items: PIZZAS, isLoading } = useMenu();
  const p = useMemo<MenuItem | undefined>(
    () => findMenuItem(PIZZAS, id),
    [id, PIZZAS],
  );
  const optionGroups = useMemo(() => (p ? getOptionsFor(p as any) : []), [p]);

  const initial = useMemo<Record<string, string | string[]>>(() => {
    const out: Record<string, string | string[]> = {};
    for (const g of optionGroups) {
      if (g.kind === "single") out[g.id] = g.defaultChoiceId ?? g.choices[0]?.id ?? "";
      else out[g.id] = [];
    }
    return out;
  }, [optionGroups]);
  const [selected, setSelected] = useState(initial);
  const [qty, setQty] = useState(1);
  const [fav, setFav] = useState(false);
  const [notes, setNotes] = useState("");

  const unit = p ? priceFor(p as any, selected) : 0;
  const total = unit * qty;

  if (!p) {
    return (
      <Phone>
        <div className="flex-1 flex items-center justify-center text-[15px] text-[var(--ios-label-secondary)]">
          {isLoading ? "Loading…" : "Item not found"}
        </div>
      </Phone>
    );
  }

  const toggleMulti = (groupId: string, choiceId: string, max?: number) => {
    setSelected((prev) => {
      const arr = new Set((prev[groupId] as string[]) ?? []);
      if (arr.has(choiceId)) arr.delete(choiceId);
      else {
        if (max && arr.size >= max) return prev;
        arr.add(choiceId);
      }
      return { ...prev, [groupId]: Array.from(arr) };
    });
  };

  return (
    <Phone>
      <div className="relative">
        {/* Hero image with floating Liquid Glass buttons */}
        <motion.div
          className="relative h-[360px] bg-[var(--ios-fill)]"
          initial={{ scale: 1.05, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
        >
          <img
            src={p.image}
            alt={p.name}
            className="absolute inset-0 w-full h-full object-cover"
            fetchPriority="high"
          />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/30 to-transparent" />
          <div
            className="absolute inset-x-0 top-0 pt-3 px-4 flex items-center justify-between"
            style={{ paddingTop: "max(env(safe-area-inset-top), 12px)" }}
          >
            <button
              onClick={() => router.history.back()}
              className="w-10 h-10 rounded-full liquid-glass flex items-center justify-center text-[var(--ios-label)] ios-press-scale"
              aria-label="Back"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => setFav(!fav)}
              className="w-10 h-10 rounded-full liquid-glass flex items-center justify-center ios-press-scale"
              aria-label="Favorite"
            >
              <Heart
                className={`w-5 h-5 ${fav ? "fill-[var(--ios-accent)] text-[var(--ios-accent)]" : "text-[var(--ios-label)]"}`}
                strokeWidth={2.2}
              />
            </button>
          </div>
        </motion.div>

        <motion.div
          className="relative -mt-6 rounded-t-[24px] bg-[var(--ios-bg)] pt-2 pb-32"
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.08, ease: [0.32, 0.72, 0, 1] }}
        >
          <div className="mx-auto mt-2 mb-4 w-9 h-1 rounded-full bg-[var(--ios-label-quaternary)]" />
          <div className="px-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-[28px] font-bold tracking-[-0.4px] leading-tight">{p.name}</h1>
                <div className="mt-1.5 flex items-center gap-3 text-[14px] text-[var(--ios-label-secondary)]">
                  <span className="flex items-center gap-1 text-[var(--ios-label)] font-medium">
                    <Star className="w-4 h-4 fill-[var(--ios-orange)] text-[var(--ios-orange)]" />
                    {p.rating} <span className="text-[var(--ios-label-secondary)] font-normal">({p.reviews})</span>
                  </span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {p.minutes} min</span>
                </div>
              </div>
              <span className="text-[22px] font-bold text-[var(--ios-accent)] whitespace-nowrap">${unit.toFixed(2)}</span>
            </div>

            <p className="mt-4 text-[15px] leading-[22px] text-[var(--ios-label-secondary)]">{p.description}</p>

            {optionGroups.map((g) => (
              <div className="mt-7" key={g.id}>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-[17px] font-semibold">{g.title}</h2>
                  {g.required && (
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ios-label-secondary)]">Required</span>
                  )}
                </div>

                {g.kind === "single" ? (
                  <div className="rounded-[12px] bg-[var(--ios-surface)] overflow-hidden">
                    {g.choices.map((c, i, arr) => {
                      const active = selected[g.id] === c.id;
                      return (
                        <button
                          key={c.id}
                          onClick={() => setSelected((prev) => ({ ...prev, [g.id]: c.id }))}
                          className={`w-full flex items-center gap-3 pl-4 pr-4 py-3.5 text-left ios-row-press ${
                            i < arr.length - 1 ? "ios-hairline" : ""
                          }`}
                        >
                          <span className="flex-1 text-[16px] text-[var(--ios-label)]">{c.label}</span>
                          {c.priceDelta !== 0 && (
                            <span className="text-[14px] text-[var(--ios-label-secondary)]">
                              {c.priceDelta > 0 ? "+" : ""}${Math.abs(c.priceDelta).toFixed(2)}
                            </span>
                          )}
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center ${
                              active
                                ? "bg-[var(--ios-accent)] text-white"
                                : "border border-[var(--ios-label-tertiary)]"
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-[12px] bg-[var(--ios-surface)] overflow-hidden">
                    {g.choices.map((c, i, arr) => {
                      const arrVal = (selected[g.id] as string[]) ?? [];
                      const active = arrVal.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          onClick={() => toggleMulti(g.id, c.id, g.maxSelections)}
                          className={`w-full flex items-center gap-3 pl-4 pr-4 py-3.5 text-left ios-row-press ${
                            i < arr.length - 1 ? "ios-hairline" : ""
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded-md flex items-center justify-center ${
                              active
                                ? "bg-[var(--ios-accent)] text-white"
                                : "border border-[var(--ios-label-tertiary)]"
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                          </span>
                          <span className="flex-1 text-[16px] text-[var(--ios-label)]">{c.label}</span>
                          {c.priceDelta !== 0 && (
                            <span className="text-[14px] text-[var(--ios-label-secondary)]">
                              +${c.priceDelta.toFixed(2)}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            <div className="mt-7">
              <h2 className="text-[17px] font-semibold mb-2">Special instructions</h2>
              <div className="rounded-[12px] bg-[var(--ios-surface)] p-4">
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Well-done, cut in 8 slices"
                  className="w-full bg-transparent outline-none text-[15px] resize-none placeholder:text-[var(--ios-label-tertiary)]"
                />
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between">
              <h2 className="text-[17px] font-semibold">Quantity</h2>
              <div className="flex items-center gap-3 h-11 px-1 rounded-full bg-[var(--ios-fill)]">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-9 h-9 rounded-full bg-[var(--ios-surface)] flex items-center justify-center ios-press-scale"
                  aria-label="Decrease"
                >
                  <Minus className="w-4 h-4" strokeWidth={2.5} />
                </button>
                <span className="text-[17px] font-semibold w-6 text-center">{qty}</span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="w-9 h-9 rounded-full bg-[var(--ios-accent)] text-white flex items-center justify-center ios-press-scale"
                  aria-label="Increase"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div
        className="fixed left-1/2 -translate-x-1/2 bottom-0 w-full max-w-[430px] z-40 px-4 pt-3 liquid-glass rounded-t-[20px] border-t-0"
        style={{ paddingBottom: "max(env(safe-area-inset-bottom), 12px)" }}
      >
        <Link
          to="/checkout"
          className="flex items-center justify-between w-full h-[54px] rounded-[16px] bg-[var(--ios-accent)] text-white px-5 ios-press-scale"
        >
          <span className="text-[17px] font-semibold">Add {qty} to cart</span>
          <span className="text-[17px] font-semibold">${total.toFixed(2)}</span>
        </Link>
      </div>
    </Phone>
  );
}
