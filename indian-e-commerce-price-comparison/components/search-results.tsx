import { TrendingDown, PackageSearch, AlertCircle } from "lucide-react"
import type { ProductOffer } from "@/lib/types"
import { PriceCard } from "@/components/price-card"
import { formatINR } from "@/lib/format"

interface SearchResultsProps {
  query: string
  offers: ProductOffer[]
  isLoading: boolean
  error?: boolean
}

function SkeletonCard() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="aspect-square w-full animate-pulse bg-muted" />
      <div className="flex flex-col gap-3 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-6 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-10 w-full animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  )
}

export function SearchResults({
  query,
  offers,
  isLoading,
  error,
}: SearchResultsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
        <AlertCircle className="h-10 w-10 text-destructive" aria-hidden="true" />
        <p className="text-base font-medium">Something went wrong</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          We couldn&apos;t fetch prices right now. Please try your search again.
        </p>
      </div>
    )
  }

  if (offers.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
        <PackageSearch
          className="h-10 w-10 text-muted-foreground"
          aria-hidden="true"
        />
        <p className="text-base font-medium">No results for “{query}”</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Try a different product name or check your spelling.
        </p>
      </div>
    )
  }

  const best = offers[0]
  const highest = offers[offers.length - 1]
  const savings = highest.price - best.price

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-accent/30 bg-accent/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-accent">
            <TrendingDown className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold">
              Best price: {formatINR(best.price)} on {best.store.name}
            </p>
            <p className="text-xs text-muted-foreground">
              {offers.length} offers found for “{query}”, sorted lowest first
            </p>
          </div>
        </div>
        {savings > 0 && (
          <span className="self-start rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground sm:self-auto">
            Save up to {formatINR(savings)}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {offers.map((offer, i) => (
          <PriceCard key={offer.id} offer={offer} isBest={i === 0} />
        ))}
      </div>
    </div>
  )
}
