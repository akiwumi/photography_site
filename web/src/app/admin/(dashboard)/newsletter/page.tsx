import { createClient } from "@/lib/supabase/server";
import type { NewsletterSubscriber } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterPage() {
  const supabase = await createClient();
  if (!supabase) return <p className="text-cream/70">Supabase not configured.</p>;
  const { data } = await supabase
    .from("newsletter_subscribers")
    .select("*")
    .order("subscribed_at", { ascending: false })
    .limit(500);
  const rows = (data || []) as NewsletterSubscriber[];

  return (
    <div>
      <h1 className="font-[family-name:var(--font-heading)] text-3xl">Newsletter</h1>
      <p className="mt-2 text-cream/70">{rows.length} subscribers shown (max 500).</p>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-cream/50">
              <th className="pb-3 pr-4">Email</th>
              <th className="pb-3 pr-4">Source</th>
              <th className="pb-3 pr-4">Active</th>
              <th className="pb-3">Joined</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-white/5">
                <td className="py-3 pr-4">{r.email}</td>
                <td className="py-3 pr-4 text-cream/70">{r.source || "—"}</td>
                <td className="py-3 pr-4">{r.subscribed ? "yes" : "no"}</td>
                <td className="py-3 text-cream/60">{new Date(r.subscribed_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
