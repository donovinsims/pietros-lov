import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertStaff(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase.rpc("is_staff", { _user_id: context.userId });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden");
}

export const listOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context);
    const { data, error } = await context.supabase
      .from("orders")
      .select("id,order_number,type,status,total,placed_at,created_at,notes,address_snapshot,order_items(id,name_snapshot,qty,unit_price,options_snapshot,notes)")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const StatusEnum = z.enum(["placed", "confirmed", "preparing", "ready", "out_for_delivery", "completed", "cancelled"]);

export const updateOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid(), status: StatusEnum }).parse(v))
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    const patch: any = { status: data.status };
    if (data.status === "ready") patch.ready_at = new Date().toISOString();
    if (data.status === "completed") patch.delivered_at = new Date().toISOString();
    if (data.status === "cancelled") patch.cancelled_at = new Date().toISOString();
    const { data: updated, error } = await context.supabase
      .from("orders")
      .update(patch)
      .eq("id", data.id)
      .select("id,status")
      .single();
    if (error) throw new Error(error.message);
    return updated;
  });

export const toggleItemAvailability = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid(), sold_out: z.boolean() }).parse(v))
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    const { data: updated, error } = await context.supabase
      .from("menu_items")
      .update({ sold_out: data.sold_out })
      .eq("id", data.id)
      .select("id,sold_out")
      .single();
    if (error) throw new Error(error.message);
    return updated;
  });