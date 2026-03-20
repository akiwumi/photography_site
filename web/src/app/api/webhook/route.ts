import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendOrderConfirmationEmail } from "@/lib/email";
import type { OrderItem, Order } from "@/types/database";

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }
  const body = await req.text();
  const sig = (await headers()).get("stripe-signature");
  if (!sig) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }
  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, secret);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as import("stripe").Stripe.Checkout.Session;
    await handleCheckoutCompleted(session);
  }

  return NextResponse.json({ received: true });
}

async function handleCheckoutCompleted(session: import("stripe").Stripe.Checkout.Session) {
  const supabase = createAdminClient();
  const sessionId = session.id;

  const { data: existing } = await supabase
    .from("orders")
    .select("id")
    .eq("stripe_session_id", sessionId)
    .maybeSingle();
  if (existing) return;

  const rawItems = session.metadata?.items;
  if (!rawItems) return;
  let baseItems: OrderItem[];
  try {
    baseItems = JSON.parse(rawItems) as OrderItem[];
  } catch {
    return;
  }

  const fulfilled: OrderItem[] = [];
  for (const item of baseItems) {
    const { data: photo, error } = await supabase
      .from("photos")
      .select("id, edition_size, edition_sold")
      .eq("id", item.photoId)
      .single();
    if (error || !photo) continue;
    const size = photo.edition_size as number | null;
    const sold = photo.edition_sold as number;
    if (size != null && sold >= size) continue;
    const nextNum = sold + 1;
    const { data: updated, error: upErr } = await supabase
      .from("photos")
      .update({ edition_sold: nextNum })
      .eq("id", item.photoId)
      .eq("edition_sold", sold)
      .select("edition_sold")
      .single();
    if (upErr || !updated) continue;
    fulfilled.push({ ...item, editionNumber: nextNum });
  }

  if (fulfilled.length === 0) return;

  const orderNumber = await generateOrderNumber(supabase);
  const total = session.amount_total ?? fulfilled.reduce((s, i) => s + i.price, 0);
  const subtotal = session.amount_subtotal ?? total;

  const { data: order, error: insErr } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      customer_email: session.customer_details?.email || session.customer_email || "",
      customer_name: session.customer_details?.name || null,
      shipping_address: extractShippingAddress(session),
      items: fulfilled,
      subtotal,
      shipping: 0,
      tax: 0,
      total,
      currency: session.currency?.toUpperCase() || "USD",
      stripe_payment_intent_id:
        typeof session.payment_intent === "string" ? session.payment_intent : null,
      stripe_session_id: sessionId,
      payment_status: "paid",
      paid_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (insErr || !order) {
    console.error(insErr);
    return;
  }

  await sendOrderConfirmationEmail(order as Order);
}

function extractShippingAddress(session: import("stripe").Stripe.Checkout.Session) {
  const s = session as unknown as {
    shipping_details?: { address?: Record<string, unknown> };
    collected_information?: { shipping_details?: { address?: Record<string, unknown> } };
  };
  const addr = s.shipping_details?.address ?? s.collected_information?.shipping_details?.address;
  return addr ? (addr as Record<string, unknown>) : null;
}

async function generateOrderNumber(supabase: ReturnType<typeof createAdminClient>) {
  const year = new Date().getFullYear();
  const start = `${year}-01-01`;
  const { count } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .gte("created_at", start);
  const n = (count ?? 0) + 1;
  return `AKI-${year}-${String(n).padStart(3, "0")}`;
}
