import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const OrderItemInput = z.object({
  menu_item_id: z.string().uuid(),
  qty: z.number().int().min(1).max(30),
  notes: z.string().max(300).optional().nullable(),
  options: z.record(z.string(), z.union([z.string(), z.array(z.string())])).optional(),
  options_labels: z.array(z.string()).optional(),
  unit_price_client: z.number().nonnegative(),
});

const PlaceOrderInput = z.object({
  type: z.enum(["pickup", "delivery"]),
  items: z.array(OrderItemInput).min(1),
  notes: z.string().max(500).optional().nullable(),
  tip: z.number().min(0).max(200).default(0),
  address_snapshot: z
    .object({
      line1: z.string(),
      line2: z.string().optional().nullable(),
      city: z.string(),
      state: z.string(),
      zip: z.string(),
    })
    .optional()
    .nullable(),
  idempotency_key: z.string().min(8).max(80),
});

export const placeOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => PlaceOrderInput.parse(v))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // Idempotency: return existing order if same key already used
    const existing = await supabase
      .from("orders")
      .select("id,order_number,total,status")
      .eq("user_id", userId)
      .eq("idempotency_key", data.idempotency_key)
      .maybeSingle();
    if (existing.data) return existing.data;

    const ids = data.items.map((i) => i.menu_item_id);
    const menuRes = await supabase
      .from("menu_items")
      .select("id,name,base_price,active,sold_out")
      .in("id", ids);
    if (menuRes.error) throw new Error(menuRes.error.message);
    const byId = new Map(menuRes.data.map((m) => [m.id, m]));

    let subtotal = 0;
    const orderItemsPayload: any[] = [];
    for (const it of data.items) {
      const m = byId.get(it.menu_item_id);
      if (!m) throw new Error(`Item not found: ${it.menu_item_id}`);
      if (!m.active || m.sold_out) throw new Error(`Item unavailable: ${m.name}`);
      // Trust client unit_price only if within +/- 30% of base_price (options can adjust price)
      const base = Number(m.base_price);
      const unit = Number(it.unit_price_client);
      if (unit < base * 0.5 || unit > base * 3) {
        throw new Error(`Price mismatch for ${m.name}`);
      }
      subtotal += unit * it.qty;
      orderItemsPayload.push({
        menu_item_id: m.id,
        name_snapshot: m.name,
        qty: it.qty,
        unit_price: unit,
        options_snapshot: { selected: it.options ?? {}, labels: it.options_labels ?? [] },
        notes: it.notes ?? null,
      });
    }

    const settingsRes = await supabase
      .from("store_settings")
      .select("tax_rate,delivery_fee,paused,pickup_enabled,delivery_enabled,min_order")
      .eq("id", 1)
      .maybeSingle();
    const s: any = settingsRes.data ?? {};
    if (s.paused) throw new Error("Store is not accepting orders right now.");
    if (data.type === "pickup" && s.pickup_enabled === false) throw new Error("Pickup is disabled.");
    if (data.type === "delivery" && s.delivery_enabled === false) throw new Error("Delivery is disabled.");
    if (s.min_order && subtotal < Number(s.min_order)) {
      throw new Error(`Minimum order is $${Number(s.min_order).toFixed(2)}.`);
    }

    const tax_rate = Number(s.tax_rate ?? 0.09);
    const delivery_fee = data.type === "delivery" ? Number(s.delivery_fee ?? 3.99) : 0;
    const tax = +(subtotal * tax_rate).toFixed(2);
    const tip = +Number(data.tip ?? 0).toFixed(2);
    const total = +(subtotal + tax + delivery_fee + tip).toFixed(2);

    const orderRes = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        type: data.type,
        status: "placed",
        payment_status: "mock_paid",
        subtotal: +subtotal.toFixed(2),
        tax,
        delivery_fee,
        tip,
        discount: 0,
        total,
        address_snapshot: data.address_snapshot ?? null,
        notes: data.notes ?? null,
        idempotency_key: data.idempotency_key,
        placed_at: new Date().toISOString(),
      })
      .select("id,order_number,total,status")
      .single();
    if (orderRes.error) throw new Error(orderRes.error.message);

    const withOrderId = orderItemsPayload.map((r) => ({ ...r, order_id: orderRes.data.id }));
    const itemsInsert = await supabase.from("order_items").insert(withOrderId);
    if (itemsInsert.error) throw new Error(itemsInsert.error.message);

    return orderRes.data;
  });

export const getMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("orders")
      .select("id,order_number,type,status,total,placed_at,created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getOrder = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid() }).parse(v))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: order, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return order;
  });