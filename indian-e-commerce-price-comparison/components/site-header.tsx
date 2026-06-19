import { Tag } from "lucide-react"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Tag className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight">
            Bachat<span className="text-primary">Box</span>
          </span>
        </a>
        <nav className="flex items-center gap-1 text-sm font-medium text-muted-foreground">
          <span className="hidden rounded-full bg-accent/10 px-3 py-1 text-accent sm:inline">
            6 stores compared
          </span>
        </nav>
      </div>
    </header>
  )
}
