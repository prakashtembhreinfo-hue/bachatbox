import type { ProductOffer, Store, StoreId } from "@/lib/types"
import { ALL_STORES, STORES, resolveStore } from "@/lib/stores"

/**
 * ----------------------------------------------------------------------------
 *  SCRAPER / SERVICE LAYER
 * ----------------------------------------------------------------------------
 *  Each store has a `fetch<Store>Offers(query)` function. Right now they all
 *  return realistic MOCK data so the UI is fully functional out of the box.
 *
 *  To make this real, replace the body of each function with a call to your
 *  backend. Two common approaches:
 *
 *  1) Node.js + Puppeteer/Playwright micro-service (handles anti-bot, proxies,
 *     captchas) exposed over HTTP:
 *
 *       const res = await fetch(`${process.env.SCRAPER_URL}/amazon?q=${query}`)
 *       return (await res.json()) as ProductOffer[]
 *
 *  2) A third-party product API (RapidAPI "Real-Time Amazon Data",
 *     "Flipkart API", SerpApi, etc.):
 *
 *       const res = await fetch(`https://...rapidapi.com/search?query=${query}`, {
 *         headers: { "X-RapidAPI-Key": process.env.RAPIDAPI_KEY! },
 *       })
 *       const json = await res.json()
 *       return json.products.map(mapToOffer)
 *
 *  Keep the return shape as `ProductOffer[]` and the rest of the app keeps
 *  working unchanged.
 * ----------------------------------------------------------------------------
 */

// --- Mock helpers ----------------------------------------------------------

function seededRandom(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return () => {
    h += 0x6d2b79f5
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function titleCase(query: string) {
  return query
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}

const VARIANTS = [
  "(Latest Model)",
  "Pro",
  "— 2024 Edition",
  "Premium",
  "Lite",
  "Plus",
  "(Official)",
]

/** Build a single believable offer for a store + query. */
function mockOffer(store: Store, query: string): ProductOffer {
  const rand = seededRandom(`${store.id}:${query.toLowerCase()}`)
  // Base price varies by query length so different searches look distinct.
  const base = 1200 + Math.floor((query.length * 137 + rand() * 9000) / 100) * 100
  const storeSwing = Math.floor((rand() - 0.5) * base * 0.35)
  const price = Math.max(199, base + storeSwing)
  const mrp = Math.round((price * (1.1 + rand() * 0.4)) / 10) * 10
  const variant = VARIANTS[Math.floor(rand() * VARIANTS.length)]
  const name = titleCase(query)

  return {
    id: `${store.id}-${query.toLowerCase().replace(/\s+/g, "-")}`,
    title: `${name} ${variant}`.trim(),
    image: `https://picsum.photos/seed/${encodeURIComponent(
      store.id + query,
    )}/480/480`,
    price,
    mrp: mrp > price ? mrp : undefined,
    rating: Math.round((3.6 + rand() * 1.4) * 10) / 10,
    ratingCount: 50 + Math.floor(rand() * 12000),
    store,
    url: `https://www.${store.id.replace("-", "")}.com/s?k=${encodeURIComponent(
      query,
    )}`,
    inStock: rand() > 0.12,
  }
}

/** Simulate network/scraper latency so loading states are visible. */
function delay<T>(value: T, ms: number): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

// --- Per-store service functions (swap these for real scrapers) ------------

export function fetchAmazonOffers(query: string): Promise<ProductOffer[]> {
  return delay([mockOffer(STORES.amazon, query)], 300)
}

export function fetchFlipkartOffers(query: string): Promise<ProductOffer[]> {
  return delay([mockOffer(STORES.flipkart, query)], 450)
}

export function fetchMyntraOffers(query: string): Promise<ProductOffer[]> {
  return delay([mockOffer(STORES.myntra, query)], 380)
}

export function fetchCromaOffers(query: string): Promise<ProductOffer[]> {
  return delay([mockOffer(STORES.croma, query)], 520)
}

export function fetchRelianceDigitalOffers(
  query: string,
): Promise<ProductOffer[]> {
  return delay([mockOffer(STORES["reliance-digital"], query)], 410)
}

export function fetchTataCliqOffers(query: string): Promise<ProductOffer[]> {
  return delay([mockOffer(STORES.tatacliq, query)], 360)
}

const STORE_FETCHERS: Record<StoreId, (q: string) => Promise<ProductOffer[]>> = {
  amazon: fetchAmazonOffers,
  flipkart: fetchFlipkartOffers,
  myntra: fetchMyntraOffers,
  croma: fetchCromaOffers,
  "reliance-digital": fetchRelianceDigitalOffers,
  tatacliq: fetchTataCliqOffers,
}

// --- Mock aggregation (fallback) -------------------------------------------

/**
 * Fan out to every mock store in parallel, dropping any that fail. Used when
 * RAPIDAPI_KEY is not set or the live API call fails.
 */
async function fetchAllMockOffers(query: string): Promise<ProductOffer[]> {
  const results = await Promise.allSettled(
    ALL_STORES.map((store) => STORE_FETCHERS[store.id](query)),
  )

  return results
    .filter(
      (r): r is PromiseFulfilledResult<ProductOffer[]> =>
        r.status === "fulfilled",
    )
    .flatMap((r) => r.value)
}

// --- Real RapidAPI integration ---------------------------------------------

/** Parse a price string like "₹1,234.00" or "Rs. 999" into a number. */
function parsePrice(raw: unknown): number | null {
  if (typeof raw === "number") return raw
  if (typeof raw !== "string") return null
  const digits = raw.replace(/[^\d.]/g, "")
  if (!digits) return null
  const n = Number.parseFloat(digits)
  return Number.isFinite(n) ? Math.round(n) : null
}

/**
 * Map one product from the "Real-Time Amazon Data" API to our ProductOffer.
 * This API is Amazon-only, so every offer is attributed to the Amazon store.
 */
function mapApiProduct(p: any, index: number): ProductOffer | null {
  const price = parsePrice(p?.product_price ?? p?.product_minimum_offer_price)
  if (price == null) return null

  const store = STORES.amazon
  const mrp = parsePrice(p?.product_original_price)
  const rating =
    p?.product_star_rating != null ? Number.parseFloat(p.product_star_rating) : undefined
  const ratingCount =
    typeof p?.product_num_ratings === "number" ? p.product_num_ratings : undefined

  return {
    id: `${store.id}-${p?.asin ?? index}`,
    title: p?.product_title ?? "Untitled product",
    image: p?.product_photo ?? "/placeholder.svg",
    price,
    mrp: mrp != null && mrp > price ? mrp : undefined,
    rating: rating != null && Number.isFinite(rating) ? rating : undefined,
    ratingCount,
    store,
    url: p?.product_url ?? "#",
    inStock: p?.product_availability
      ? !/out of stock|unavailable/i.test(p.product_availability)
      : true,
  }
}

/**
 * Call RapidAPI "Real-Time Amazon Data" for live Amazon.in listings.
 * Docs: https://rapidapi.com/letscrape-6bRBa3QguO5/api/real-time-amazon-data
 * Note: Amazon-only — other Indian stores require their own API/scraper.
 */
async function fetchRealOffers(query: string): Promise<ProductOffer[]> {
  const url =
    "https://real-time-amazon-data.p.rapidapi.com/search" +
    `?query=${encodeURIComponent(query)}&country=IN&page=1&sort_by=LOWEST_PRICE`

  const res = await fetch(url, {
    headers: {
      "X-RapidAPI-Key": process.env.RAPIDAPI_KEY as string,
      "X-RapidAPI-Host": "real-time-amazon-data.p.rapidapi.com",
    },
    // Cache identical queries for 5 minutes to save API quota.
    next: { revalidate: 300 },
  })

  if (!res.ok) {
    throw new Error(`RapidAPI responded ${res.status}`)
  }

  const json = await res.json()
  const products: any[] = json?.data?.products ?? []
  return products
    .map((p, i) => mapApiProduct(p, i))
    .filter((o): o is ProductOffer => o !== null)
}

/**
 * Map one product from the multi-store "Real-Time Product Search" aggregator
 * API to our ProductOffer. Each product carries an `offer` with the store it
 * came from (Amazon.in, Flipkart, Croma, etc.), so we resolve the store badge
 * dynamically.
 */
function mapAggregatorProduct(p: any, index: number): ProductOffer | null {
  const offer = p?.offer ?? {}
  const price = parsePrice(offer.price ?? p?.typical_price_range?.[0])
  if (price == null) return null

  const storeName: string = offer.store_name ?? "Store"
  const store = resolveStore(storeName)
  const mrp = parsePrice(offer.original_price)
  const rating =
    p?.product_rating != null ? Number.parseFloat(p.product_rating) : undefined
  const ratingCount =
    typeof p?.product_num_reviews === "number" ? p.product_num_reviews : undefined

  return {
    id: `${store.id}-${p?.product_id ?? index}`,
    title: p?.product_title ?? "Untitled product",
    image: p?.product_photos?.[0] ?? "/placeholder.svg",
    price,
    mrp: mrp != null && mrp > price ? mrp : undefined,
    rating: rating != null && Number.isFinite(rating) ? rating : undefined,
    ratingCount,
    store,
    url: offer.offer_page_url ?? p?.product_page_url ?? "#",
    inStock: (offer.on_sale ?? true) !== false,
  }
}

/**
 * Call RapidAPI "Real-Time Product Search" — a multi-store aggregator that
 * returns offers across Amazon.in, Flipkart, Croma and more in a single call.
 * Requires subscribing to this API on RapidAPI (same RAPIDAPI_KEY works).
 * Docs: https://rapidapi.com/letscrape-6bRBa3QguO5/api/real-time-product-search
 */
async function fetchAggregatorOffers(query: string): Promise<ProductOffer[]> {
  const url =
    "https://real-time-product-search.p.rapidapi.com/search" +
    `?q=${encodeURIComponent(query)}&country=in&language=en&limit=30&sort_by=LOWEST_PRICE`

  const res = await fetch(url, {
    headers: {
      "X-RapidAPI-Key": process.env.RAPIDAPI_KEY as string,
      "X-RapidAPI-Host": "real-time-product-search.p.rapidapi.com",
    },
    next: { revalidate: 300 },
  })

  if (!res.ok) {
    throw new Error(`Aggregator API responded ${res.status}`)
  }

  const json = await res.json()
  const products: any[] = json?.data?.products ?? json?.data ?? []
  return products
    .map((p, i) => mapAggregatorProduct(p, i))
    .filter((o): o is ProductOffer => o !== null)
}

/**
 * Public entry point. Tries the multi-store aggregator first, then falls back
 * to the Amazon-only feed, then to mock data — so the UI always shows results
 * even while you are still subscribing to upstream APIs.
 */
export async function fetchAllOffers(query: string): Promise<ProductOffer[]> {
  if (!process.env.RAPIDAPI_KEY) {
    return fetchAllMockOffers(query)
  }

  // 1) Preferred: multi-store aggregator (real cross-store comparison).
  try {
    const offers = await fetchAggregatorOffers(query)
    if (offers.length > 0) return offers
  } catch (err) {
    console.log("[v0] Aggregator API unavailable, trying Amazon feed:", err)
  }

  // 2) Fallback: Amazon-only live data (currently subscribed).
  try {
    const offers = await fetchRealOffers(query)
    if (offers.length > 0) return offers
  } catch (err) {
    console.log("[v0] Amazon API failed, falling back to mock:", err)
  }

  // 3) Last resort: mock data so the UI is never empty.
  return fetchAllMockOffers(query)
}
