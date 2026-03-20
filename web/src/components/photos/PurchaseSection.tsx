"use client";

import { useState } from "react";
import { formatUsdCents, editionRemaining, isSoldOut } from "@/lib/utils";
import type { Photo } from "@/types/database";

type Size = "small" | "medium" | "large";

const labels: Record<Size, string> = {
  small: "Small",
  medium: "Medium",
  large: "Large",
};

export function PurchaseSection({ photo }: { photo: Photo }) {
  const [size, setSize] = useState<Size>("medium");
  const [loading, setLoading] = useState(false);
  const soldOut = isSoldOut(photo);
  const remaining = editionRemaining(photo);

  const price =
    size === "small" ? photo.price_small : size === "medium" ? photo.price_medium : photo.price_large;
  const w =
    size === "small"
      ? photo.size_small_width
      : size === "medium"
        ? photo.size_medium_width
        : photo.size_large_width;
  const h =
    size === "small"
      ? photo.size_small_height
      : size === "medium"
        ? photo.size_medium_height
        : photo.size_large_height;

  async function checkout() {
    if (!price || soldOut) return;
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{ photoId: photo.id, size }],
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      alert(data.error || "Checkout failed");
    } catch {
      alert("Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  if (!photo.is_for_sale) return null;

  return (
    <div className="mt-10 border-t border-stone pt-10">
      <p className="text-sm font-semibold uppercase tracking-widest text-muted-brown">Limited edition</p>
      {remaining != null && (
        <p className="mt-2 font-[family-name:var(--font-heading)] text-xl text-charcoal">
          {remaining} of {photo.edition_size} remaining
        </p>
      )}
      {soldOut ? (
        <p className="mt-4 text-warm-gray">This edition is sold out.</p>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-3">
            {(["small", "medium", "large"] as const).map((s) => {
              const p = s === "small" ? photo.price_small : s === "medium" ? photo.price_medium : photo.price_large;
              if (p == null) return null;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`min-h-[48px] rounded-sm border px-4 py-2 text-sm font-semibold transition-colors ${
                    size === s
                      ? "border-terracotta bg-terracotta text-cream"
                      : "border-stone bg-warm-white text-charcoal hover:border-terracotta"
                  }`}
                >
                  {labels[s]}
                </button>
              );
            })}
          </div>
          {price != null && (
            <p className="mt-4 text-lg text-charcoal">
              {formatUsdCents(price)}
              {w && h ? (
                <span className="text-warm-gray">
                  {" "}
                  · {w} × {h} cm
                </span>
              ) : null}
            </p>
          )}
          <button
            type="button"
            onClick={checkout}
            disabled={loading || soldOut}
            className="mt-8 h-12 min-h-[48px] w-full max-w-xs rounded-sm bg-terracotta px-6 text-sm font-semibold uppercase tracking-widest text-cream transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto"
          >
            {loading ? "Redirecting…" : "Purchase print"}
          </button>
        </>
      )}
    </div>
  );
}
