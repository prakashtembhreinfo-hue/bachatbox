"use client"

import { useState, type FormEvent } from "react"
import { Search, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchBarProps {
  onSearch: (query: string) => void
  isLoading?: boolean
  initialValue?: string
  className?: string
}

export function SearchBar({
  onSearch,
  isLoading = false,
  initialValue = "",
  className,
}: SearchBarProps) {
  const [value, setValue] = useState(initialValue)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = value.trim()
    if (trimmed) onSearch(trimmed)
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={cn("w-full", className)}
    >
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm focus-within:ring-2 focus-within:ring-ring/40">
        <div className="flex flex-1 items-center gap-2 pl-3">
          <Search
            className="h-5 w-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Search for a product, e.g. iPhone 15, Nike running shoes…"
            aria-label="Search for a product to compare prices"
            className="h-11 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || !value.trim()}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="h-4 w-4 sm:hidden" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            {isLoading ? "Comparing…" : "Compare Prices"}
          </span>
        </button>
      </div>
    </form>
  )
}
