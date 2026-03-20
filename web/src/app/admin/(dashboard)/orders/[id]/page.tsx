import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/types/database";

type Props = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) notFound();
  const { data } = await supabase.from("orders").select("*").eq("id", id).single();
  if (!data) notFound();
  const order = data as Order;

  return (
    <div>
      <Link href="/admin/orders" className="text-sm text-cream/60 no-underline hover:text-cream">
        ← Orders
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-heading)] text-3xl">{order.order_number}</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-sm border border-white/10 p-6">
          <p className="text-xs uppercase tracking-widest text-cream/50">Customer</p>
          <p className="mt-2 text-cream">{order.customer_name || "—"}</p>
          <p className="text-cream/80">{order.customer_email}</p>
        </div>
        <div className="rounded-sm border border-white/10 p-6">
          <p className="text-xs uppercase tracking-widest text-cream/50">Status</p>
          <p className="mt-2">Payment: {order.payment_status}</p>
          <p>Fulfillment: {order.fulfillment_status}</p>
        </div>
      </div>
      <div className="mt-8 rounded-sm border border-white/10 p-6">
        <p className="text-xs uppercase tracking-widest text-cream/50">Items</p>
        <ul className="mt-4 space-y-2">
          {order.items.map((item, i) => (
            <li key={i} className="text-cream/90">
              {item.photoTitle} — {item.size}
              {item.editionNumber != null ? ` — #${item.editionNumber}` : ""} — ${(item.price / 100).toFixed(0)}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-lg">Total: ${(order.total / 100).toFixed(2)}</p>
      </div>
    </div>
  );
}
