import { Star, ExternalLink, Trophy } from "lucide-react"
import type { ProductOffer } from "@/lib/types"
import { formatINR, discountPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

interface PriceCardProps {
  offer: ProductOffer
  isBest?: boolean
}

export function PriceCard({ offer, isBest = false }: PriceCardProps) {
  const discount = discountPercent(offer.price, offer.mrp)

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-lg",
        isBest
          ? "border-accent ring-2 ring-accent/40"
          : "border-border shadow-sm",
      )}
    >
      {isBest && (
        <div className="flex items-center gap-1.5 bg-accent px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-accent-foreground">
          <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
          Best Price
        </div>
      )}

      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={offer.image || "/placeholder.svg"}
          alt={offer.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span
          className={cn(
            "absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold",
            offer.store.badgeClass,
          )}
        >
          {offer.store.name}
        </span>
        {discount > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-foreground/85 px-2.5 py-1 text-xs font-semibold text-background">
            {discount}% off
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-card-foreground">
          {offer.title}
        </h3>

        {offer.rating ? (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-0.5 rounded-md bg-accent/10 px-1.5 py-0.5 font-semibold text-accent">
              {offer.rating.toFixed(1)}
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
            </span>
            {offer.ratingCount ? (
              <span>{offer.ratingCount.toLocaleString("en-IN")} ratings</span>
            ) : null}
          </div>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-card-foreground">
                {formatINR(offer.price)}
              </span>
              {offer.mrp ? (
                <span className="text-sm text-muted-foreground line-through">
                  {formatINR(offer.mrp)}
                </span>
              ) : null}
            </div>
            <span
              className={cn(
                "text-xs font-medium",
                offer.inStock ? "text-accent" : "text-destructive",
              )}
            >
              {offer.inStock ? "In stock" : "Out of stock"}
            </span>
          </div>
        </div>

        <a
          href={offer.url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "inline-flex h-10 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90",
            isBest
              ? "bg-accent text-accent-foreground"
              : "bg-secondary text-secondary-foreground",
          )}
        >
          View on {offer.store.name}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}
