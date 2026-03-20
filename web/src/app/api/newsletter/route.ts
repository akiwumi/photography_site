import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendNewsletterWelcome } from "@/lib/email";

const schema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  source: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Invalid email" }, { status: 400 });
    }
    const supabase = createAdminClient();
    const { email, name, source } = parsed.data;

    const { data: existing } = await supabase
      .from("newsletter_subscribers")
      .select("id, subscribed")
      .eq("email", email)
      .maybeSingle();

    if (existing?.subscribed) {
      return NextResponse.json({ success: true, message: "Already subscribed" });
    }

    if (existing && !existing.subscribed) {
      await supabase
        .from("newsletter_subscribers")
        .update({ subscribed: true, subscribed_at: new Date().toISOString(), unsubscribed_at: null })
        .eq("id", existing.id);
    } else {
      await supabase.from("newsletter_subscribers").insert({
        email,
        name: name || null,
        source: source || "site",
        subscribed: true,
      });
    }

    await sendNewsletterWelcome(email, name);
    return NextResponse.json({ success: true, message: "Subscribed" });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
