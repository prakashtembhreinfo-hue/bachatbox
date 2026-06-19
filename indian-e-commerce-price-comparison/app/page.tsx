"use client"

import { useState } from "react"
import useSWR from "swr"
import { Sparkles } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { SearchBar } from "@/components/search-bar"
import { SearchResults } from "@/components/search-results"
import type { SearchResponse } from "@/lib/types"

const EXAMPLES = [
  "iPhone 15",
  "Sony WH-1000XM5",
  "Nike Air Max",
  "Instant Pot",
  "Samsung 55 inch TV",
]

const fetcher = async (url: string): Promise<SearchResponse> => {
  const res = await fetch(url)
  if (!res.ok) throw new Error("Request failed")
  return res.json()
}

export default function Page() {
  const [query, setQuery] = useState("")

  // SWR only fires when there is a query (key is null otherwise).
  const { data, error, isLoading } = useSWR<SearchResponse>(
    query ? `/api/search?q=${encodeURIComponent(query)}` : null,
    fetcher,
    { revalidateOnFocus: false, keepPreviousData: true },
  )

  const hasSearched = query.length > 0

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
        {/* Hero / search */}
        <section
          className={
            hasSearched
              ? "py-8"
              : "flex flex-col items-center py-16 text-center sm:py-24"
          }
        >
          {!hasSearched && (
            <>
              <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium text-muted-foreground">
                <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                Compare across Amazon, Flipkart, Myntra &amp; more
              </span>
              <h1 className="max-w-2xl text-balance text-4xl font-bold tracking-tight sm:text-5xl">
                Find the <span className="text-primary">best price</span> on any
                product in India
              </h1>
              <p className="mt-4 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg">
                Search once and instantly compare live prices across India&apos;s
                top e-commerce stores. We sort everything lowest to highest so
                you always grab the best deal.
              </p>
            </>
          )}

          <div
            className={
              hasSearched ? "w-full" : "mt-8 w-full max-w-2xl"
            }
          >
            <SearchBar
              onSearch={setQuery}
              isLoading={isLoading}
              initialValue={query}
            />

            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Try:</span>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setQuery(ex)}
                  className="rounded-full border border-border bg-card px-3 py-1 font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Results */}
        {hasSearched && (
          <section aria-live="polite">
            <SearchResults
              query={query}
              offers={data?.offers ?? []}
              isLoading={isLoading}
              error={Boolean(error)}
            />
          </section>
        )}
      </main>
    </div>
  )
}
