import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function serverPublic() {
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if ((key.startsWith("sb_publishable_") || key.startsWith("sb_secret_")) &&
            h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export type PublicMenuItem = {
  id: string;
  name: string;
  slug: string | null;
  description: string | null;
  price: number;
  rating: number;
  reviews_count: number;
  minutes: number;
  image_url: string | null;
  category_id: string;
  category_name: string;
  sold_out: boolean;
};

export type PublicCategory = { id: string; name: string; slug: string; sort_order: number };

export const getMenu = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const [catsRes, itemsRes, storeRes] = await Promise.all([
    sb.from("categories").select("id,name,slug,sort_order").eq("active", true).order("sort_order"),
    sb.from("menu_items")
      .select("id,name,slug,description,base_price,rating,reviews_count,minutes,image_url,category_id,sold_out,active,sort_order,categories(name)")
      .eq("active", true)
      .order("sort_order"),
    sb.from("store_settings").select("*").eq("id", 1).maybeSingle(),
  ]);
  if (catsRes.error) throw new Error(catsRes.error.message);
  if (itemsRes.error) throw new Error(itemsRes.error.message);

  const categories: PublicCategory[] = (catsRes.data ?? []).map((c) => ({
    id: c.id, name: c.name, slug: c.slug, sort_order: c.sort_order ?? 0,
  }));
  const items: PublicMenuItem[] = (itemsRes.data ?? []).map((r: any) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    description: r.description,
    price: Number(r.base_price),
    rating: Number(r.rating ?? 4.7),
    reviews_count: r.reviews_count ?? 0,
    minutes: r.minutes ?? 20,
    image_url: r.image_url,
    category_id: r.category_id,
    category_name: r.categories?.name ?? "",
    sold_out: !!r.sold_out,
  }));
  return { categories, items, store: storeRes.data ?? null };
});

export const getStoreStatus = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const { data, error } = await sb.from("store_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
});