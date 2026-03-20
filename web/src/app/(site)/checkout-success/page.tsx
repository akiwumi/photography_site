import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Order } from "@/types/database";

type Search = { searchParams: Promise<{ session_id?: string }> };

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({ searchParams }: Search) {
  const { session_id } = await searchParams;
  if (!session_id) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-warm-gray">If you completed checkout, you&apos;ll receive a confirmation email shortly.</p>
        <Link href="/shop" className="mt-6 inline-block text-terracotta no-underline">
          Back to shop
        </Link>
      </div>
    );
  }

  let order: Order | null = null;
  try {
    const supabase = createAdminClient();
    const { data } = await supabase.from("orders").select("*").eq("stripe_session_id", session_id).single();
    order = data as Order | null;
  } catch {
    order = null;
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-[family-name:var(--font-heading)] text-3xl text-charcoal">Thank you</h1>
        <p className="mt-4 text-warm-gray">
          Your payment is processing. You&apos;ll receive a confirmation email with edition details when everything is
          finalized.
        </p>
        <Link href="/collections" className="mt-8 inline-block text-terracotta no-underline">
          Browse more work
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-[family-name:var(--font-heading)] text-4xl text-charcoal">Your print is on the way</h1>
      <p className="mt-4 text-lg text-warm-gray">
        Thank you — you&apos;ll receive edition details and tracking as soon as I ship.
      </p>
      <div className="mt-10 rounded-sm border border-stone bg-warm-white p-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-brown">Order</p>
        <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl text-charcoal">{order.order_number}</p>
        <ul className="mt-6 space-y-3 text-warm-gray">
          {order.items.map((item, i) => (
            <li key={i}>
              <span className="text-charcoal">{item.photoTitle}</span> — {item.size}
              {item.editionNumber != null ? ` — Edition #${item.editionNumber}` : ""} — $
              {(item.price / 100).toFixed(0)}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-charcoal">
          Total: <strong>${(order.total / 100).toFixed(2)}</strong>
        </p>
      </div>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          href="/shop"
          className="inline-flex h-12 items-center rounded-sm bg-terracotta px-6 text-sm font-semibold uppercase tracking-widest text-cream no-underline"
        >
          Continue browsing
        </Link>
        <Link href="/blog" className="inline-flex h-12 items-center text-terracotta no-underline">
          Read the blog
        </Link>
      </div>
    </div>
  );
}
