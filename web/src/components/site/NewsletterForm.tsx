"use client";

import { useState } from "react";

type Props = { source?: string; className?: string };

export function NewsletterForm({ source = "footer", className = "" }: Props) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setStatus("ok");
      setMessage("You’re in — check your inbox.");
      setEmail("");
    } catch {
      setStatus("err");
      setMessage("Something went wrong. Try again?");
    }
  }

  return (
    <form onSubmit={onSubmit} className={`flex flex-col gap-3 sm:flex-row sm:items-end ${className}`}>
      <div className="min-w-0 flex-1">
        <label htmlFor="newsletter-email" className="sr-only">
          Email
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="h-12 w-full min-h-[48px] rounded-sm border border-stone bg-warm-white px-4 text-charcoal placeholder:text-warm-gray focus:border-terracotta focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={status === "loading"}
        className="h-12 min-h-[48px] shrink-0 rounded-sm bg-terracotta px-6 text-sm font-semibold uppercase tracking-widest text-cream transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {status === "loading" ? "…" : "Subscribe"}
      </button>
      {message && (
        <p className="text-sm text-warm-gray sm:sr-only" role="status">
          {message}
        </p>
      )}
    </form>
  );
}
