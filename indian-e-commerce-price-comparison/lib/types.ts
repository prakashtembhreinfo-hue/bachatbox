export type StoreId =
  | "amazon"
  | "flipkart"
  | "myntra"
  | "croma"
  | "reliance-digital"
  | "tatacliq"

export interface Store {
  id: StoreId
  name: string
  /** Tailwind classes used to render the store badge */
  badgeClass: string
}

export interface ProductOffer {
  id: string
  /** The product title as listed on the store */
  title: string
  /** Absolute image URL for the product */
  image: string
  /** Price in Indian Rupees (paise not used; whole rupees) */
  price: number
  /** Optional original/struck-through price for discount display */
  mrp?: number
  /** Average rating out of 5, when available */
  rating?: number
  /** Number of ratings/reviews, when available */
  ratingCount?: number
  /** The store this offer belongs to */
  store: Store
  /** Deep link to the product page on the store */
  url: string
  /** Whether the item is reported as in stock */
  inStock: boolean
}

export interface SearchResponse {
  query: string
  /** Offers, already sorted lowest price first by the API */
  offers: ProductOffer[]
}
