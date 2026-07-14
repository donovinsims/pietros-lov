import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, MapPin, Bell, Star, Plus, Flame } from "lucide-react";
import { motion } from "motion/react";
import { Phone, NavBar, LargeTitle, TabBar, Page, Card } from "@/ios/ui";
import { CATEGORIES } from "@/ios/data";
import { useMenu } from "@/hooks/useMenu";
import { useState } from "react";

export const Route = createFileRoute("/")({ component: HomePage });

function HomePage() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("Pizza");
  const { items: PIZZAS, isLoading } = useMenu();
  const featured = PIZZAS[0];
  return (
    <Phone>
      <NavBar
        leading={
          <button className="ios-press flex flex-col items-start -ml-1">
            <span className="text-[10px] font-medium uppercase tracking-[0.5px] text-[var(--ios-label-secondary)]">Deliver to</span>
            <span className="flex items-center gap-0.5 text-[15px] font-semibold text-[var(--ios-label)]">
              <MapPin className="w-[14px] h-[14px] text-[var(--ios-accent)]" strokeWidth={2.5} />
              123 Main St
              <ChevronDown className="w-[14px] h-[14px]" strokeWidth={2.5} />
            </span>
          </button>
        }
        trailing={
          <button className="ios-press w-9 h-9 rounded-full bg-[var(--ios-fill)] flex items-center justify-center text-[var(--ios-label)]" aria-label="Notifications">
            <Bell className="w-[19px] h-[19px]" strokeWidth={2.2} />
          </button>
        }
      />
      <Page>
        <LargeTitle title="Ciao, Pietro" subtitle="What are you craving today?" />

        {/* Category chips (iOS filter pills) */}
        <div className="flex gap-2 overflow-x-auto hide-scrollbar px-4 pb-4 -mb-2">
          {CATEGORIES.map((c) => {
            const active = c === cat;
            return (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`flex-shrink-0 h-8 px-3.5 rounded-full text-[14px] font-semibold ios-press ${
                  active ? "bg-[var(--ios-accent)] text-white" : "bg-[var(--ios-fill)] text-[var(--ios-label)]"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* Featured hero card */}
        {featured && (
        <div className="px-4 pt-2">
          <Link to="/product" search={{ id: featured.id }} className="block ios-press-scale">
            <Card className="relative">
              <div className="relative h-44">
                <img src={featured.image} alt={featured.name} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 to-transparent" />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 h-6 px-2 rounded-full liquid-glass text-[11px] font-bold text-[var(--ios-accent)]">
                  <Flame className="w-3 h-3" strokeWidth={2.5} /> Featured
                </span>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <div className="text-[13px] opacity-90">Signature</div>
                  <div className="text-[22px] font-bold leading-tight">{featured.name}</div>
                </div>
              </div>
            </Card>
          </Link>
        </div>
        )}

        {isLoading && (
          <div className="px-4 pt-4 space-y-3">
            {[0,1,2].map(i => (
              <div key={i} className="h-[116px] rounded-[16px] bg-[var(--ios-fill)] animate-pulse" />
            ))}
          </div>
        )}

        {/* Popular section */}
        <div className="flex items-baseline justify-between px-4 pt-6 pb-2">
          <h2 className="text-[22px] font-bold tracking-[-0.3px] text-[var(--ios-label)]">Popular Near You</h2>
          <Link to="/search" className="text-[15px] font-medium text-[var(--ios-accent)] ios-press">See All</Link>
        </div>

        <div className="px-4 space-y-3">
          {PIZZAS.filter((p) => p.category === cat).slice(0, 12).map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.035, ease: [0.32, 0.72, 0, 1] }}
            >
              <Link to="/product" search={{ id: p.id }} className="block ios-press-scale">
                <Card>
                  <div className="flex gap-3 p-3">
                    <img src={p.image} alt={p.name} className="w-[92px] h-[92px] rounded-[12px] object-cover flex-shrink-0" loading="lazy" />
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[17px] font-semibold text-[var(--ios-label)] leading-tight truncate">{p.name}</h3>
                        <span className="text-[15px] font-semibold text-[var(--ios-label)]">${p.price.toFixed(2)}</span>
                      </div>
                      <p className="text-[13px] text-[var(--ios-label-secondary)] mt-1 line-clamp-2">{p.description}</p>
                      <div className="mt-auto pt-2 flex items-center justify-between">
                        <div className="flex items-center gap-1 text-[12px] font-medium text-[var(--ios-label-secondary)]">
                          <Star className="w-3.5 h-3.5 fill-[var(--ios-orange)] text-[var(--ios-orange)]" />
                          <span className="text-[var(--ios-label)]">{p.rating}</span>
                          <span>· {p.minutes} min</span>
                        </div>
                        <button
                          onClick={(e) => e.preventDefault()}
                          className="w-8 h-8 rounded-full bg-[var(--ios-accent)] text-white flex items-center justify-center ios-press-scale"
                          aria-label={`Add ${p.name}`}
                        >
                          <Plus className="w-4 h-4" strokeWidth={3} />
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Floating cart pill */}
        <div className="fixed left-1/2 -translate-x-1/2 bottom-[92px] z-40 w-full max-w-[430px] px-4 pointer-events-none">
          <Link
            to="/checkout"
            className="pointer-events-auto flex items-center justify-between px-4 h-12 rounded-full bg-[var(--ios-label)] text-[var(--ios-bg-elevated)] shadow-[0_10px_30px_rgba(0,0,0,0.25)] ios-press-scale"
          >
            <span className="text-[15px] font-semibold flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-[11px] font-bold">2</span>
              View Cart
            </span>
            <span className="text-[15px] font-semibold">$39.00</span>
          </Link>
        </div>
      </Page>
      <TabBar />
    </Phone>
  );
}
