import { createClient } from "@/lib/supabase/server";
import type { ContactSubmission } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminContactPage() {
  const supabase = await createClient();
  if (!supabase) return <p className="text-cream/70">Supabase not configured.</p>;
  const { data } = await supabase
    .from("contact_submissions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  const rows = (data || []) as ContactSubmission[];

  return (
    <div>
      <h1 className="font-[family-name:var(--font-heading)] text-3xl">Contact</h1>
      <div className="mt-8 space-y-6">
        {rows.map((r) => (
          <div key={r.id} className="rounded-sm border border-white/10 p-6">
            <p className="font-semibold text-cream">{r.name}</p>
            <p className="text-sm text-cream/70">{r.email}</p>
            {r.subject && <p className="mt-2 text-cream/90">{r.subject}</p>}
            <p className="mt-3 whitespace-pre-wrap text-cream/80">{r.message}</p>
            <p className="mt-3 text-xs text-cream/40">{new Date(r.created_at).toLocaleString()}</p>
          </div>
        ))}
        {rows.length === 0 && <p className="text-cream/50">No messages.</p>}
      </div>
    </div>
  );
}
