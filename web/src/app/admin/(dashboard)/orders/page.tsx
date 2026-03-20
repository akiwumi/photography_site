import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  if (!supabase) return <p className="text-cream/70">Supabase not configured.</p>;
  const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(100);
  const orders = (data || []) as Order[];

  return (
    <div>
      <h1 className="font-[family-name:var(--font-heading)] text-3xl">Orders</h1>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-cream/50">
              <th className="pb-3 pr-4">Order</th>
              <th className="pb-3 pr-4">Customer</th>
              <th className="pb-3 pr-4">Total</th>
              <th className="pb-3 pr-4">Payment</th>
              <th className="pb-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-white/5">
                <td className="py-3 pr-4">
                  <Link href={`/admin/orders/${o.id}`} className="text-terracotta no-underline">
                    {o.order_number}
                  </Link>
                </td>
                <td className="py-3 pr-4 text-cream/80">{o.customer_email}</td>
                <td className="py-3 pr-4">${(o.total / 100).toFixed(2)}</td>
                <td className="py-3 pr-4">{o.payment_status}</td>
                <td className="py-3 text-cream/60">{new Date(o.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="mt-6 text-cream/50">No orders yet.</p>}
      </div>
    </div>
  );
}
