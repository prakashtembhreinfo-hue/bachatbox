import type { Store, StoreId } from "./types"

/**
 * Central registry of the Indian e-commerce stores we compare against.
 * Add a new entry here (and a matching scraper/service function in
 * `lib/scrapers/`) to expand coverage.
 */
export const STORES: Record<StoreId, Store> = {
  amazon: {
    id: "amazon",
    name: "Amazon",
    badgeClass: "bg-[#ff9900]/15 text-[#b86e00]",
  },
  flipkart: {
    id: "flipkart",
    name: "Flipkart",
    badgeClass: "bg-[#2874f0]/15 text-[#2874f0]",
  },
  myntra: {
    id: "myntra",
    name: "Myntra",
    badgeClass: "bg-[#ff3f6c]/15 text-[#e02a57]",
  },
  croma: {
    id: "croma",
    name: "Croma",
    badgeClass: "bg-[#1ba784]/15 text-[#0f8a6c]",
  },
  "reliance-digital": {
    id: "reliance-digital",
    name: "Reliance Digital",
    badgeClass: "bg-[#e4002b]/15 text-[#c2001f]",
  },
  tatacliq: {
    id: "tatacliq",
    name: "Tata CLiQ",
    badgeClass: "bg-[#d61c4e]/15 text-[#b01640]",
  },
}

export const ALL_STORES = Object.values(STORES)

/** Fallback badge for stores returned by the API that we don't have branding for. */
const GENERIC_BADGE = "bg-muted text-muted-foreground"

/**
 * Map a free-form store name from the API (e.g. "Amazon.in", "Flipkart",
 * "Croma - Electronics") to one of our known stores, or build a generic
 * Store object so the offer still renders with a readable badge.
 */
export function resolveStore(rawName: string): Store {
  const name = (rawName || "").trim()
  const lower = name.toLowerCase()

  const match = ALL_STORES.find((s) => {
    const key = s.name.toLowerCase().replace(/\s+/g, "")
    return lower.includes(key) || lower.includes(s.id.replace("-", ""))
  })
  if (match) return match

  const slug = (lower.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ||
    "store") as StoreId

  return {
    id: slug,
    name: name || "Store",
    badgeClass: GENERIC_BADGE,
  }
}
