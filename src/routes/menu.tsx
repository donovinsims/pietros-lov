import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Phone, NavBar, LargeTitle, Page, Card, TabBar } from "@/ios/ui";
import { CATEGORIES, type Category } from "@/ios/data";
import { useMenu, type MenuItem } from "@/hooks/useMenu";
import { useState } from "react";

/* ── Static supplements: items not yet in Supabase ──────────────── */
type StaticItem = {
  id: string;
  name: string;
  price: number;
  description: string;
  category: Category;
};

const STATIC_SUPPLEMENTS: StaticItem[] = [
  // ── Family / Party Trays (24 hr notice) ──
  { id: "tray-full-lasagna", name: "Full Tray · Lasagna", price: 85, description: "Serves 16–20. Includes salad & bread.", category: "Dinners" },
  { id: "tray-full-ravioli", name: "Full Tray · Meat/Cheese Ravioli", price: 85, description: "Serves 16–20. Includes salad & bread.", category: "Dinners" },
  { id: "tray-full-tortellini", name: "Full Tray · Meat Tortellini", price: 85, description: "Serves 16–20. Includes salad & bread.", category: "Dinners" },
  { id: "tray-full-spaghetti", name: "Full Tray · Spaghetti/Mostaccioli", price: 65, description: "Serves 16–20. Includes salad & bread.", category: "Dinners" },
  { id: "tray-half-lasagna", name: "Half Tray · Lasagna", price: 45, description: "Serves 8–10. Includes salad & bread.", category: "Dinners" },
  { id: "tray-half-ravioli", name: "Half Tray · Meat/Cheese Ravioli", price: 45, description: "Serves 8–10. Includes salad & bread.", category: "Dinners" },
  { id: "tray-half-tortellini", name: "Half Tray · Meat Tortellini", price: 45, description: "Serves 8–10. Includes salad & bread.", category: "Dinners" },
  { id: "tray-half-spaghetti", name: "Half Tray · Spaghetti/Mostaccioli", price: 35, description: "Serves 8–10. Includes salad & bread.", category: "Dinners" },
  { id: "tray-beef-lb", name: "Pietro's Italian Beef (per lb)", price: 12.50, description: "By the pound.", category: "Sandwiches" },
  { id: "tray-salad-full", name: "Pietro's Salad · Full", price: 34, description: "Full tray of our signature Italian chopped salad.", category: "Dinners" },
  { id: "tray-salad-half", name: "Pietro's Salad · Half", price: 18, description: "Half tray of our signature Italian chopped salad.", category: "Dinners" },
];

const ALL_CATEGORIES = ["All", ...CATEGORIES] as const;
type FilterCategory = (typeof ALL_CATEGORIES)[number];

function matchesCategory(item: MenuItem | StaticItem, cat: FilterCategory): boolean {
  if (cat === "All") return true;
  return item.category === cat;
}

export const Route = createFileRoute("/menu")({ component: MenuPage });

function MenuPage() {
  const [cat, setCat] = useState<FilterCategory>("All");
  const { items: supabaseItems, isLoading } = useMenu();

  // Merge Supabase items with static supplements (avoid duplicates by id)
  const supabaseIds = new Set(supabaseItems.map((i) => i.id));
  const allItems: (MenuItem | StaticItem)[] = [
    ...supabaseItems,
    ...STATIC_SUPPLEMENTS.filter((s) => !supabaseIds.has(s.id)),
  ];

  const filtered = allItems.filter((item) => matchesCategory(item, cat));

  // Group by category for "All" view
  const grouped = cat === "All"
    ? CATEGORIES.map((c) => ({
        category: c,
        items: allItems.filter((i) => i.category === c),
      })).filter((g) => g.items.length > 0)
    : [{ category: cat, items: filtered }];

  return (
    <Phone>
      <NavBar
        title="Menu"
        showBack
        backTo="/"
      />
      <Page>
        <LargeTitle title="Full Menu" subtitle="Browse everything we serve" />

        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto hide-scrollbar px-4 pb-4 -mb-2">
          {ALL_CATEGORIES.map((c) => {
            const active = c === cat;
            return (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`flex-shrink-0 h-8 px-3.5 rounded-full text-[14px] font-semibold ios-press ${
                  active
                    ? "bg-[var(--ios-accent)] text-white"
                    : "bg-[var(--ios-fill)] text-[var(--ios-label)]"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* Loading skeletons */}
        {isLoading && (
          <div className="px-4 pt-4 space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[80px] rounded-[16px] bg-[var(--ios-fill)] animate-pulse" />
            ))}
          </div>
        )}

        {/* Menu sections */}
        {!isLoading && grouped.map((group) => (
          <div key={group.category} className="mt-2">
            <div className="flex items-baseline justify-between px-4 pt-5 pb-2">
              <h2 className="text-[22px] font-bold tracking-[-0.3px] text-[var(--ios-label)]">
                {group.category}
              </h2>
              <span className="text-[13px] font-medium text-[var(--ios-label-secondary)]">
                {group.items.length} items
              </span>
            </div>

            <div className="px-4 space-y-2">
              {group.items.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.03, ease: [0.32, 0.72, 0, 1] }}
                >
                  <Link
                    to="/product"
                    search={{ id: item.id }}
                    className="block ios-press-scale"
                  >
                    <Card>
                      <div className="flex items-center justify-between gap-3 p-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-[17px] font-semibold text-[var(--ios-label)] leading-tight truncate">
                            {item.name}
                          </h3>
                          {item.description && (
                            <p className="text-[13px] text-[var(--ios-label-secondary)] mt-0.5 line-clamp-2">
                              {item.description}
                            </p>
                          )}
                        </div>
                        <span className="text-[17px] font-semibold text-[var(--ios-label)] flex-shrink-0">
                          ${item.price.toFixed(2)}
                        </span>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        ))}

        {/* Empty state */}
        {!isLoading && filtered.length === 0 && (
          <div className="px-4 pt-12 text-center">
            <p className="text-[17px] text-[var(--ios-label-secondary)]">
              No items in this category yet.
            </p>
          </div>
        )}

        {/* Disclaimer */}
        <p className="px-4 pt-6 pb-2 text-[12px] text-[var(--ios-label-secondary)] leading-relaxed">
          All prices subject to change. Plus tax and delivery. No substitutions.
        </p>
      </Page>
      <TabBar />
    </Phone>
  );
}
