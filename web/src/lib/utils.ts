export function formatUsdCents(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function editionRemaining(photo: {
  edition_size: number | null;
  edition_sold: number;
}) {
  if (photo.edition_size == null) return null;
  return Math.max(0, photo.edition_size - photo.edition_sold);
}

export function isSoldOut(photo: {
  is_for_sale: boolean;
  edition_size: number | null;
  edition_sold: number;
}) {
  if (!photo.is_for_sale) return true;
  if (photo.edition_size == null) return false;
  const r = editionRemaining(photo);
  return r !== null && r <= 0;
}
