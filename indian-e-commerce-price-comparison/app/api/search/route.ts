import { NextResponse } from "next/server"
import { fetchAllOffers } from "@/lib/scrapers"
import type { SearchResponse } from "@/lib/types"

/**
 * GET /api/search?q=<product name>
 *
 * This is the single backend entry point the frontend talks to. It fans out to
 * every store's scraper/service function, sorts the combined offers by price
 * (lowest first), and returns them.
 *
 * Because real scraping is slow and rate-limited, in production you'd typically:
 *   - cache results per query (e.g. Upstash Redis / `revalidateTag`)
 *   - run the heavy Puppeteer work in a separate Node service or queue
 *   - add rate limiting on this route
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("q")?.trim() ?? ""

  if (!query) {
    return NextResponse.json(
      { error: "Missing search query. Pass ?q=<product name>." },
      { status: 400 },
    )
  }

  try {
    const offers = await fetchAllOffers(query)
    offers.sort((a, b) => a.price - b.price)

    const payload: SearchResponse = { query, offers }
    return NextResponse.json(payload, {
      headers: {
        // Cache at the edge for a minute; tweak to taste.
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    })
  } catch (error) {
    console.log("[v0] /api/search failed:", (error as Error).message)
    return NextResponse.json(
      { error: "Failed to fetch prices. Please try again." },
      { status: 500 },
    )
  }
}
