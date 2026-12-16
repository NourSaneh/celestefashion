'use client'
import {useMemo, useState} from 'react'
import type {Product} from '@/lib/types'
import ProductCard from './ProductCard'

const TYPE_ORDER = ['Dresses', 'Sets', 'Tops & shirts', 'Shorts & skirts', 'Swim', 'Pareos', 'Bags', 'Caps', 'Home']
const FOR_ORDER = ['Women', 'Men', 'Kids']
type Facet = 'for' | 'type' | 'collection'

const valuesOf = (p: Product, f: Facet): string[] => (f === 'for' ? p.audience : f === 'type' ? (p.type ? [p.type] : []) : [p.collection.title])

export default function ProductGrid({products, currency, facets}: {products: Product[]; currency: string; facets: Facet[]}) {
  const options = useMemo(() => {
    const out: Partial<Record<Facet, string[]>> = {}
    for (const f of facets) {
      const vals = Array.from(new Set(products.flatMap((p) => valuesOf(p, f))))
      const order = f === 'type' ? TYPE_ORDER : f === 'for' ? FOR_ORDER : []
      if (order.length) vals.sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99))
      if (vals.length > 1) out[f] = vals
    }
    return out
  }, [products, facets])
  const [sel, setSel] = useState<Partial<Record<Facet, string>>>({})
  const shown = products.filter((p) => facets.every((f) => !sel[f] || valuesOf(p, f).includes(sel[f]!)))
  const label: Record<Facet, string> = {for: 'For', type: 'Type', collection: 'Collection'}

  return (
    <>
      {Object.keys(options).length > 0 && (
        <div className="mx-auto flex max-w-[1240px] flex-col gap-3 px-5">
          {(Object.keys(options) as Facet[]).map((f) => (
            <div key={f} className="flex flex-wrap items-center gap-2" role="group" aria-label={label[f]}>
              <span className="mr-1 w-[5.5rem] text-xs tracking-[.14em] text-muted">{label[f].toUpperCase()}</span>
              {['All', ...options[f]!].map((x) => {
                const on = (sel[f] ?? 'All') === x
                return (
                  <button
                    key={x}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSel({...sel, [f]: x === 'All' ? undefined : x})}
                    className={`min-h-11 rounded-full border px-5 text-[15px] transition-colors ${on ? 'border-blue bg-blue text-ivory' : 'border-line hover:border-blue'}`}
                  >
                    {x}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      )}
      <p className="mx-auto mt-5 max-w-[1240px] px-5 text-sm text-muted">{shown.length} pieces</p>
      <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-x-[22px] gap-y-10 px-5 pb-20 pt-4">
        {shown.map((p, i) => (
          <ProductCard key={p.slug} p={p} currency={currency} i={Math.min(i, 12)} priority={i < 4} />
        ))}
        {shown.length === 0 && <p className="text-muted">Nothing here yet.</p>}
      </div>
    </>
  )
}
