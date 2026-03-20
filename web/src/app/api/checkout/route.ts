import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { siteUrl } from "@/lib/env";
import type { OrderItem } from "@/types/database";

const bodySchema = z.object({
  items: z
    .array(
      z.object({
        photoId: z.string().uuid(),
        size: z.enum(["small", "medium", "large"]),
      })
    )
    .min(1)
    .max(1),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 });
    }
    const supabase = createAdminClient();
    const items: OrderItem[] = [];
    const stripeImages: string[] = [];

    for (const line of parsed.data.items) {
      const { data: photo, error } = await supabase
        .from("photos")
        .select("*")
        .eq("id", line.photoId)
        .eq("published", true)
        .eq("is_for_sale", true)
        .single();
      if (error || !photo) {
        return NextResponse.json({ success: false, error: "Print not available" }, { status: 400 });
      }
      const editionSize = photo.edition_size as number | null;
      const editionSold = photo.edition_sold as number;
      if (editionSize != null && editionSold >= editionSize) {
        return NextResponse.json({ success: false, error: "Sold out" }, { status: 400 });
      }
      const priceKey =
        line.size === "small"
          ? "price_small"
          : line.size === "medium"
            ? "price_medium"
            : "price_large";
      const price = photo[priceKey] as number | null;
      if (price == null || price <= 0) {
        return NextResponse.json({ success: false, error: "Price not set" }, { status: 400 });
      }
      items.push({
        photoId: photo.id,
        photoSlug: photo.slug,
        photoTitle: photo.title,
        size: line.size,
        price,
      });
      const img = photo.image_url as string;
      if (img?.startsWith("http")) stripeImages.push(img);
    }

    const stripe = getStripe();
    const lineItems = items.map((item, i) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: `${item.photoTitle} — ${item.size} print`,
          images: stripeImages[i] ? [stripeImages[i]] : [],
        },
        unit_amount: item.price,
      },
      quantity: 1,
    }));

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: `${siteUrl()}/checkout-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}/shop`,
      customer_creation: "always",
      billing_address_collection: "required",
      shipping_address_collection: { allowed_countries: ["US", "CA", "GB"] },
      metadata: {
        items: JSON.stringify(items),
      },
    });

    return NextResponse.json({
      success: true,
      url: session.url,
      sessionId: session.id,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "Checkout failed" },
      { status: 400 }
    );
  }
}
