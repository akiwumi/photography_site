import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  if (!supabase) {
    return <p className="text-cream/70">Configure Supabase environment variables.</p>;
  }
  const { count: orderCount } = await supabase.from("orders").select("*", { count: "exact", head: true });
  const { count: subCount } = await supabase.from("newsletter_subscribers").select("*", { count: "exact", head: true });

  return (
    <div>
      <h1 className="font-[family-name:var(--font-heading)] text-3xl">Dashboard</h1>
      <p className="mt-2 text-cream/70">Overview of orders and subscribers.</p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="rounded-sm border border-white/10 p-6">
          <p className="text-sm uppercase tracking-widest text-cream/50">Orders</p>
          <p className="mt-2 text-3xl font-semibold">{orderCount ?? 0}</p>
          <Link href="/admin/orders" className="mt-4 inline-block text-terracotta no-underline">
            View orders →
          </Link>
        </div>
        <div className="rounded-sm border border-white/10 p-6">
          <p className="text-sm uppercase tracking-widest text-cream/50">Subscribers</p>
          <p className="mt-2 text-3xl font-semibold">{subCount ?? 0}</p>
          <Link href="/admin/newsletter" className="mt-4 inline-block text-terracotta no-underline">
            Manage list →
          </Link>
        </div>
      </div>
    </div>
  );
}
