/** 1_234 → "1,2k", 128_400 → "128k", 1_500_000 → "1,5tr". Gen Z-style compact counts. */
export function formatCount(n: number): string {
  const fmt = (v: number) => v.toFixed(v < 10 ? 1 : 0).replace(".", ",").replace(/,0$/, "");
  if (n >= 1_000_000) return `${fmt(n / 1_000_000)}tr`;
  if (n >= 1_000) return `${fmt(n / 1_000)}k`;
  return String(n);
}

/** 12345 → "12.345" (Vietnamese grouping). */
export const formatNumber = (n: number) => new Intl.NumberFormat("vi-VN").format(n);
