"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) {
        setError(err.message);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Sign-in failed");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-sm border border-stone bg-warm-white p-8 shadow-sm"
      >
        <h1 className="font-[family-name:var(--font-heading)] text-2xl text-charcoal">Admin</h1>
        {error && <p className="mt-4 text-sm text-error">{error}</p>}
        <label className="mt-6 block text-sm font-semibold text-charcoal" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-2 h-12 w-full rounded-sm border border-stone px-3"
          required
        />
        <label className="mt-4 block text-sm font-semibold text-charcoal" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-2 h-12 w-full rounded-sm border border-stone px-3"
          required
        />
        <button
          type="submit"
          className="mt-8 h-12 w-full rounded-sm bg-rich-black text-sm font-semibold uppercase tracking-widest text-cream"
        >
          Sign in
        </button>
      </form>
    </div>
  );
}
