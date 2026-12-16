'use client'
import {useEffect, useMemo, useState} from 'react'
import {AUDIENCE_LABELS, KIDS_GROUPS, PRODUCT_TYPES} from '@/lib/catalog'
import type {Product} from '@/lib/types'

/** The filter rows a product list can show: For (Women/Men/Kids), Girls/Boys, Type and Collection. */
export type Facet = 'for' | 'kids' | 'type' | 'collection'
export type Selection = Partial<Record<Facet, string>>
export type Options = Partial<Record<Facet, string[]>>

export const FACET_LABEL: Record<Facet, string> = {for: 'For', kids: 'For', type: 'Type', collection: 'Collection'}
const ORDER: Partial<Record<Facet, readonly string[]>> = {type: PRODUCT_TYPES, for: AUDIENCE_LABELS, kids: KIDS_GROUPS}

const valuesOf = (p: Product, f: Facet): string[] =>
  f === 'for' ? p.audience : f === 'kids' ? (p.kidsFor ?? []) : f === 'type' ? (p.type ? [p.type] : []) : [p.collection.title]

/**
 * Filter state for a list of products: which buttons to offer (only rows with a real choice),
 * what's selected, and the products that match. Supports deep links such as /kids?for=girls.
 */
export function useFacets(products: Product[], facets: Facet[]) {
  const options = useMemo(() => {
    const out: Options = {}
    for (const f of facets) {
      const vals = Array.from(new Set(products.flatMap((p) => valuesOf(p, f))))
      const order = ORDER[f] ?? []
      if (order.length) vals.sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99))
      if (vals.length > 1 || (f === 'kids' && vals.length)) out[f] = vals
    }
    return out
  }, [products, facets])

  const [selection, setSelection] = useState<Selection>({})

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('for')
    const hit = q && options.kids?.find((v) => v.toLowerCase() === q.toLowerCase())
    if (hit) setSelection((s) => ({...s, kids: hit}))
  }, [options])

  const select = (f: Facet, value: string) => setSelection((s) => ({...s, [f]: value === 'All' ? undefined : value}))
  const clear = () => setSelection({})
  const active = Object.values(selection).some(Boolean)
  const shown = products.filter((p) => facets.every((f) => !selection[f] || valuesOf(p, f).includes(selection[f]!)))

  return {options, selection, select, clear, active, shown}
}
