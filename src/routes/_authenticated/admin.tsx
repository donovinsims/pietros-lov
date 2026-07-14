import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { listOrders, updateOrderStatus } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin")({ component: AdminPage });

const STATUSES = ["placed", "confirmed", "preparing", "ready", "out_for_delivery", "completed", "cancelled"] as const;
type Status = (typeof STATUSES)[number];

function AdminPage() {
  const qc = useQueryClient();
  const list = useServerFn(listOrders);
  const update = useServerFn(updateOrderStatus);

  const q = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: () => list(),
    refetchInterval: 15_000,
  });

  const mutation = useMutation({
    mutationFn: (v: { id: string; status: Status }) => update({ data: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "orders"] }),
  });

  useEffect(() => {
    const ch = supabase
      .channel("admin-orders")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
        qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  const orders = (q.data ?? []) as any[];
  const [tab, setTab] = useState<"active" | "done">("active");
  const filtered = orders.filter((o) =>
    tab === "active"
      ? !["completed", "cancelled"].includes(o.status)
      : ["completed", "cancelled"].includes(o.status));

  const nextStatus = (s: Status): Status | null => {
    const flow: Status[] = ["placed", "confirmed", "preparing", "ready", "out_for_delivery", "completed"];
    const i = flow.indexOf(s);
    return i >= 0 && i < flow.length - 1 ? flow[i + 1] : null;
  };

  return (
    <div className="min-h-screen bg-[var(--ios-bg)] p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Pietro's Kitchen</h1>
            <p className="text-[var(--ios-label-secondary)] text-sm">Live order board</p>
          </div>
          <div className="flex gap-2 bg-[var(--ios-fill)] p-1 rounded-full">
            {(["active", "done"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold ${tab === t ? "bg-white shadow" : ""}`}>
                {t === "active" ? `Active (${orders.filter((o) => !["completed","cancelled"].includes(o.status)).length})` : "Completed"}
              </button>
            ))}
          </div>
        </div>

        {q.isLoading && <div>Loading…</div>}
        {q.error && <div className="text-red-600">Not authorized. This page is staff-only.</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((o) => {
            const next = nextStatus(o.status);
            return (
              <div key={o.id} className="rounded-2xl bg-white border border-[var(--ios-chrome-border)] p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xl font-bold">#{o.order_number}</div>
                  <span className="text-xs uppercase tracking-wide px-2 py-1 rounded-full bg-[var(--ios-fill)]">{o.status}</span>
                </div>
                <div className="text-xs text-[var(--ios-label-secondary)] mb-2">
                  {o.type} · ${Number(o.total).toFixed(2)} · {new Date(o.created_at).toLocaleTimeString()}
                </div>
                <ul className="text-sm space-y-1 mb-3">
                  {(o.order_items ?? []).map((it: any) => (
                    <li key={it.id}>
                      <span className="font-medium">{it.qty}×</span> {it.name_snapshot}
                      {it.notes ? <span className="text-[var(--ios-label-secondary)]"> — {it.notes}</span> : null}
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2">
                  {next && (
                    <button
                      onClick={() => mutation.mutate({ id: o.id, status: next })}
                      className="flex-1 h-10 rounded-xl bg-[var(--ios-accent)] text-white text-sm font-semibold">
                      → {next.replace(/_/g, " ")}
                    </button>
                  )}
                  {!["completed", "cancelled"].includes(o.status) && (
                    <button
                      onClick={() => mutation.mutate({ id: o.id, status: "cancelled" })}
                      className="h-10 px-3 rounded-xl bg-[var(--ios-fill)] text-sm font-semibold">
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && !q.isLoading && (
            <div className="col-span-full text-center py-16 text-[var(--ios-label-secondary)]">No orders here.</div>
          )}
        </div>
      </div>
    </div>
  );
}