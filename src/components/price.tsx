import { stegaClean } from 'next-sanity'

type Work = {
  availability?: string | null
  priceOnRequest?: boolean | null
  price?: number | null
}

type Text = {
  statusAvailable?: string | null
  statusReserved?: string | null
  statusSold?: string | null
  statusNotForSale?: string | null
  priceOnRequest?: string | null
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

// Price (a number, so it carries a data-sanity attribute) and the availability label.
export function PriceLine({ work, text, priceAttr, statusAttr }: { work: Work; text: Text; priceAttr?: string; statusAttr?: string }) {
  const availability = stegaClean(work.availability)
  const status =
    availability === 'sold'
      ? text.statusSold
      : availability === 'reserved'
        ? text.statusReserved
        : availability === 'notForSale'
          ? text.statusNotForSale
          : text.statusAvailable
  return (
    <p className="flex items-baseline gap-3 text-base">
      {work.priceOnRequest ? (
        <span data-sanity={priceAttr}>{text.priceOnRequest}</span>
      ) : typeof work.price === 'number' ? (
        <span data-sanity={priceAttr} className="tabular-nums">
          {usd.format(work.price)}
        </span>
      ) : null}
      <span data-sanity={statusAttr} className="text-sm text-[var(--ink-soft)]">
        {status}
      </span>
    </p>
  )
}
