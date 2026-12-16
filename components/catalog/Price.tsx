import {money} from '@/lib/format'

export default function Price({
  price,
  sale,
  currency,
  className = '',
}: {
  price?: number | null
  sale?: number | null
  currency: string
  className?: string
}) {
  if (price == null) return <p className={`text-muted ${className}`}>Price on request</p>
  if (sale != null && sale < price)
    return (
      <p className={className}>
        <span className="font-medium text-terra-ink">{money(sale, currency)}</span> <s className="text-muted">{money(price, currency)}</s>
      </p>
    )
  return <p className={`font-medium ${className}`}>{money(price, currency)}</p>
}
