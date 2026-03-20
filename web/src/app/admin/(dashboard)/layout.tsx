import Link from "next/link";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/newsletter", label: "Newsletter" },
  { href: "/admin/contact", label: "Contact" },
];

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-rich-black text-cream">
      <div className="flex min-h-screen">
        <aside className="hidden w-52 shrink-0 border-r border-white/10 p-6 md:block">
          <p className="font-[family-name:var(--font-heading)] text-lg">Akiwumi</p>
          <nav className="mt-8 flex flex-col gap-3 text-sm">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="text-cream/80 no-underline hover:text-cream">
                {n.label}
              </Link>
            ))}
            <Link href="/" className="mt-8 text-cream/50 no-underline hover:text-cream">
              ← Site
            </Link>
          </nav>
        </aside>
        <div className="flex-1 p-6 md:p-10">{children}</div>
      </div>
    </div>
  );
}
