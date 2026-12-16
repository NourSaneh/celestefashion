'use client'
import {useState} from 'react'
import type {Product} from '@/lib/types'
import ProductCard from './ProductCard'

export default function ProductGrid({products, currency}: {products: Product[]; currency: string}) {
  const ORDER = ['Women', 'Men', 'Kids', 'Caps', 'Accessories']
  const cats = (Array.from(new Set(products.map((p) => p.category).filter(Boolean))) as string[]).sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99))
  const filters = cats.length > 1 ? ['All', ...cats] : []
  const [f, setF] = useState('All')
  const shown = products.filter((p) => f === 'All' || p.category === f)
  return (
    <>
      {filters.length > 0 && (
        <div className="mx-auto flex max-w-[1240px] flex-wrap gap-2.5 px-5" role="group" aria-label="Filter">
          {filters.map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={f === x}
              onClick={() => setF(x)}
              className={`min-h-11 rounded-full border px-5.5 text-[15px] transition-colors ${f === x ? 'border-blue bg-blue text-ivory' : 'border-line hover:border-blue'}`}
            >
              {x}
            </button>
          ))}
        </div>
      )}
      <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-x-[22px] gap-y-10 px-5 pb-20 pt-8">
        {shown.map((p, i) => (
          <ProductCard key={p.slug} p={p} currency={currency} i={i} />
        ))}
        {shown.length === 0 && <p className="text-muted">Nothing here yet.</p>}
      </div>
    </>
  )
}
