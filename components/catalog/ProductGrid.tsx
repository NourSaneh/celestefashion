'use client'
import {useEffect, useMemo, useState} from 'react'
import {AUDIENCE_LABELS, KIDS_GROUPS, PRODUCT_TYPES} from '@/lib/catalog'
import type {Product} from '@/lib/types'
import ProductCard from './ProductCard'

/** The filter rows a grid can show: For (Women/Men/Kids), Girls/Boys, Type and Collection. */
export type Facet = 'for' | 'kids' | 'type' | 'collection'
const ORDER: Partial<Record<Facet, readonly string[]>> = {type: PRODUCT_TYPES, for: AUDIENCE_LABELS, kids: KIDS_GROUPS}

const valuesOf = (p: Product, f: Facet): string[] =>
  f === 'for' ? p.audience : f === 'kids' ? (p.kidsFor ?? []) : f === 'type' ? (p.type ? [p.type] : []) : [p.collection.title]

export default function ProductGrid({products, currency, facets}: {products: Product[]; currency: string; facets: Facet[]}) {
  const options = useMemo(() => {
    const out: Partial<Record<Facet, string[]>> = {}
    for (const f of facets) {
      const vals = Array.from(new Set(products.flatMap((p) => valuesOf(p, f))))
      const order = ORDER[f] ?? []
      if (order.length) vals.sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99))
      if (vals.length > 1 || (f === 'kids' && vals.length)) out[f] = vals
    }
    return out
  }, [products, facets])
  const [sel, setSel] = useState<Partial<Record<Facet, string>>>({})
  // deep links such as /kids?for=girls
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('for')
    const hit = q && options.kids?.find((v) => v.toLowerCase() === q.toLowerCase())
    if (hit) setSel((s) => ({...s, kids: hit}))
  }, [options])
  const shown = products.filter((p) => facets.every((f) => !sel[f] || valuesOf(p, f).includes(sel[f]!)))
  const label: Record<Facet, string> = {for: 'For', kids: 'For', type: 'Type', collection: 'Collection'}

  return (
    <>
      {Object.keys(options).length > 0 && (
        <div className="mx-auto flex max-w-[1240px] flex-col gap-4 sm:gap-3 sm:px-5">
          {(Object.keys(options) as Facet[]).map((f) => (
            <div key={f} className="sm:flex sm:items-center sm:gap-2" role="group" aria-label={label[f]}>
              <span className="mb-2 block px-5 text-xs tracking-[.14em] text-muted sm:mb-0 sm:mr-1 sm:w-[5.5rem] sm:flex-none sm:px-0">
                {label[f].toUpperCase()}
              </span>
              <div className="flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                {['All', ...options[f]!].map((x) => {
                  const on = (sel[f] ?? 'All') === x
                  return (
                    <button
                      key={x}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSel({...sel, [f]: x === 'All' ? undefined : x})}
                      className={`min-h-11 flex-none whitespace-nowrap rounded-full border px-4 text-[15px] transition-colors sm:px-5 ${on ? 'border-blue bg-blue text-ivory' : 'border-line hover:border-blue'}`}
                    >
                      {x}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="mx-auto mt-5 max-w-[1240px] px-5 text-sm text-muted" aria-live="polite">
        {shown.length} pieces
      </p>
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-3 gap-y-8 px-4 pb-16 pt-4 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))] sm:gap-x-[22px] sm:gap-y-10 sm:px-5 sm:pb-20">
        {shown.map((p, i) => (
          <ProductCard key={p.slug} p={p} currency={currency} i={Math.min(i, 12)} priority={i < 4} />
        ))}
        {shown.length === 0 && <p className="text-muted">Nothing here yet.</p>}
      </div>
    </>
  )
}
