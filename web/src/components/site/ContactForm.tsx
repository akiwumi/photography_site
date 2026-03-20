"use client";

import { useState } from "react";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          subject: fd.get("subject"),
          message: fd.get("message"),
          inquiryType: fd.get("inquiryType"),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStatus("ok");
      e.currentTarget.reset();
    } catch {
      setStatus("err");
    }
  }

  if (status === "ok") {
    return (
      <p className="text-lg text-charcoal">
        Thank you — I&apos;ll get back to you soon. If it&apos;s urgent, email hello@akiwumiphoto.com.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 grid max-w-xl gap-6">
      <div>
        <label htmlFor="name" className="block text-sm font-semibold text-charcoal">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          className="mt-2 h-12 w-full rounded-sm border border-stone bg-warm-white px-4 focus:border-terracotta focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-semibold text-charcoal">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="mt-2 h-12 w-full rounded-sm border border-stone bg-warm-white px-4 focus:border-terracotta focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="subject" className="block text-sm font-semibold text-charcoal">
          Subject
        </label>
        <input
          id="subject"
          name="subject"
          className="mt-2 h-12 w-full rounded-sm border border-stone bg-warm-white px-4 focus:border-terracotta focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="inquiryType" className="block text-sm font-semibold text-charcoal">
          Type
        </label>
        <select
          id="inquiryType"
          name="inquiryType"
          className="mt-2 h-12 w-full rounded-sm border border-stone bg-warm-white px-4 focus:border-terracotta focus:outline-none"
        >
          <option value="general">General</option>
          <option value="commission">Commission</option>
          <option value="exhibition">Exhibition</option>
          <option value="print_purchase">Print / collecting</option>
        </select>
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-semibold text-charcoal">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          className="mt-2 w-full rounded-sm border border-stone bg-warm-white px-4 py-3 focus:border-terracotta focus:outline-none"
        />
      </div>
      {status === "err" && <p className="text-sm text-error">Couldn&apos;t send. Try again or email directly.</p>}
      <button
        type="submit"
        disabled={status === "loading"}
        className="h-12 max-w-xs rounded-sm bg-terracotta px-6 text-sm font-semibold uppercase tracking-widest text-cream disabled:opacity-50"
      >
        {status === "loading" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
