import {imgLarge} from '@/lib/img'
import {SITE_URL} from '@/lib/site'
import type {Product} from '@/lib/types'

/**
 * Product details for search engines (schema.org): name, photos, brand and, when a price is set,
 * the price and availability. Google can show these in search results.
 */
export default function ProductJsonLd({p, url, currency}: {p: Product; url: string; currency: string}) {
  const price = p.salePrice ?? p.price
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    sku: p.code,
    url,
    image: p.colours
      .flatMap((c) => c.images.slice(0, 1))
      .map(imgLarge)
      .filter(Boolean),
    description: p.description ?? `${p.name} from the ${p.collection.title} collection.`,
    brand: {'@type': 'Brand', name: 'Celeste'},
    color: p.colours.map((c) => c.name).join(', ') || undefined,
    ...(price
      ? {
          offers: {
            '@type': 'Offer',
            url,
            price,
            priceCurrency: currency,
            availability: p.soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
          },
        }
      : {}),
  }
  // "<" is escaped so text from the dashboard can never close the script tag
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}} />
}
