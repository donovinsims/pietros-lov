import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, Star } from "lucide-react";
import { Phone, NavBar, LargeTitle, TabBar, Page, Card } from "@/ios/ui";
import { useMenu } from "@/hooks/useMenu";

export const Route = createFileRoute("/favorites")({ component: FavoritesPage });

function FavoritesPage() {
  const { items: PIZZAS } = useMenu();
  const [favs, setFavs] = useState<Set<string>>(new Set());
  const toggle = (id: string) => {
    setFavs((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const items = PIZZAS.filter((p) => favs.size === 0 || favs.has(p.id));

  return (
    <Phone>
      <NavBar />
      <Page>
        <LargeTitle title="Favorites" subtitle={`${items.length} saved`} />

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-24 gap-3 text-center px-8">
            <div className="w-16 h-16 rounded-full bg-[var(--ios-fill)] flex items-center justify-center">
              <Heart className="w-8 h-8 text-[var(--ios-label-secondary)]" strokeWidth={2} />
            </div>
            <div className="text-[17px] font-semibold">No favorites yet</div>
            <div className="text-[15px] text-[var(--ios-label-secondary)]">Tap the heart on any dish to save it here.</div>
          </div>
        ) : (
          <div className="px-4 grid grid-cols-2 gap-3">
            {items.map((p) => (
              <Link key={p.id} to="/product" search={{ id: p.id }} className="ios-press-scale">
                <Card>
                  <div className="relative">
                    <img src={p.image} alt={p.name} className="w-full h-32 object-cover" />
                    <button
                      onClick={(e) => { e.preventDefault(); toggle(p.id); }}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/85 backdrop-blur flex items-center justify-center"
                      aria-label="Remove from favorites"
                    >
                      <Heart className="w-4 h-4 fill-[var(--ios-accent)] text-[var(--ios-accent)]" />
                    </button>
                  </div>
                  <div className="p-3">
                    <div className="text-[15px] font-semibold text-[var(--ios-label)] truncate">{p.name}</div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[13px] font-medium text-[var(--ios-label-secondary)] flex items-center gap-1">
                        <Star className="w-3 h-3 fill-[var(--ios-orange)] text-[var(--ios-orange)]" />
                        {p.rating}
                      </span>
                      <span className="text-[14px] font-semibold">${p.price.toFixed(2)}</span>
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
