const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
})

/** Format a whole-rupee number as e.g. ₹1,29,999 */
export function formatINR(amount: number): string {
  return inr.format(amount)
}

/** Percentage discount of price vs mrp, rounded. Returns 0 when not applicable. */
export function discountPercent(price: number, mrp?: number): number {
  if (!mrp || mrp <= price) return 0
  return Math.round(((mrp - price) / mrp) * 100)
}
