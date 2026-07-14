import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMenu, type PublicMenuItem } from "@/lib/menu.functions";
import type { Category } from "@/ios/data";

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  rating: number;
  reviews: number;
  minutes: number;
  category: Category;
  description: string;
  image: string;
  sold_out: boolean;
};

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800&auto=format&fit=crop&q=70";

function mapCategory(name: string): Category {
  const n = name.toLowerCase();
  if (n.includes("pizza")) return "Pizza";
  if (n.includes("chicken")) return "Chicken";
  if (n.includes("sandwich") || n.includes("calzone") || n.includes("stromboli")) return "Sandwiches";
  if (n.includes("pasta") || n.includes("dinner")) return "Dinners";
  if (n.includes("salad") || n.includes("appetizer") || n.includes("side")) return "Appetizers";
  if (n.includes("dessert")) return "Desserts";
  if (n.includes("drink") || n.includes("lunch") || n.includes("beverage")) return "Lunch";
  return "Appetizers";
}

function toMenuItem(r: PublicMenuItem): MenuItem {
  return {
    id: r.id,
    name: r.name,
    price: r.price,
    rating: r.rating || 4.7,
    reviews: r.reviews_count || 0,
    minutes: r.minutes || 20,
    category: mapCategory(r.category_name),
    description: r.description ?? "",
    image: r.image_url || FALLBACK_IMG,
    sold_out: r.sold_out,
  };
}

export function useMenu() {
  const fetchMenu = useServerFn(getMenu);
  const q = useQuery({
    queryKey: ["menu"],
    queryFn: () => fetchMenu(),
    staleTime: 60_000,
  });
  const items = (q.data?.items ?? []).map(toMenuItem);
  return {
    items,
    categories: q.data?.categories ?? [],
    store: q.data?.store ?? null,
    isLoading: q.isLoading,
  };
}