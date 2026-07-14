import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Star, Clock } from "lucide-react";
import { Phone, NavBar, LargeTitle, TabBar, Page, SearchField, Card } from "@/ios/ui";
import { useMenu } from "@/hooks/useMenu";

export const Route = createFileRoute("/search")({ component: SearchPage });

const RECENT = ["Margherita", "Diavola", "Tiramisu", "Garlic knots"];
const TRENDING = ["Truffle Funghi", "Prosciutto", "Pepperoni", "Calzone", "Burrata", "Tiramisu"];

function SearchPage() {
  const [q, setQ] = useState("");
  const { items: PIZZAS } = useMenu();
  const results = useMemo(
    () => PIZZAS.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())),
    [q, PIZZAS],
  );

  return (
    <Phone>
      <NavBar />
      <Page>
        <LargeTitle title="Search" />
        <div className="px-4 pb-3">
          <SearchField value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pizzas, sides, drinks" autoFocus />
        </div>

        {q === "" ? (
          <>
            <div className="px-6 pt-3 pb-1 text-[13px] font-normal uppercase tracking-[0.4px] text-[var(--ios-label-secondary)]">Recent</div>
            <div className="mx-4 rounded-[12px] bg-[var(--ios-surface)] overflow-hidden">
              {RECENT.map((r, i) => (
                <button
                  key={r}
                  onClick={() => setQ(r)}
                  className="w-full flex items-center gap-3 pl-4 ios-row-press"
                >
                  <Clock className="w-[18px] h-[18px] text-[var(--ios-label-secondary)]" />
                  <div className={`flex-1 text-left py-2.5 pr-4 text-[17px] text-[var(--ios-label)] ${i < RECENT.length - 1 ? "ios-hairline" : ""}`}>
                    {r}
                  </div>
                </button>
              ))}
            </div>

            <div className="px-6 pt-6 pb-2 text-[13px] font-normal uppercase tracking-[0.4px] text-[var(--ios-label-secondary)]">Trending</div>
            <div className="px-4 flex flex-wrap gap-2">
              {TRENDING.map((t) => (
                <button
                  key={t}
                  onClick={() => setQ(t)}
                  className="h-8 px-3.5 rounded-full bg-[var(--ios-fill)] text-[14px] font-medium text-[var(--ios-label)] ios-press"
                >
                  {t}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="px-4 space-y-3 pt-1">
            {results.length === 0 && (
              <div className="text-center pt-16 text-[15px] text-[var(--ios-label-secondary)]">No results for "{q}"</div>
            )}
            {results.map((p) => (
              <Link key={p.id} to="/product" search={{ id: p.id }} className="block ios-press-scale">
                <Card>
                  <div className="flex gap-3 p-3">
                    <img src={p.image} className="w-16 h-16 rounded-[10px] object-cover" alt={p.name} loading="lazy" />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <h3 className="text-[17px] font-semibold truncate">{p.name}</h3>
                        <span className="text-[15px] font-semibold">${p.price.toFixed(2)}</span>
                      </div>
                      <p className="text-[13px] text-[var(--ios-label-secondary)] line-clamp-1 mt-0.5">{p.description}</p>
                      <div className="flex items-center gap-1 mt-1 text-[12px] font-medium">
                        <Star className="w-3 h-3 fill-[var(--ios-orange)] text-[var(--ios-orange)]" />
                        {p.rating} · {p.reviews} reviews
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </Page>
      <TabBar />
    </Phone>
  );
}
