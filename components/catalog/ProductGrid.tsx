'use client'
import type {ReactNode} from 'react'
import type {Product} from '@/lib/types'
import FilterRows from './FilterRows'
import ProductList from './ProductList'
import {useFacets, type Facet} from './useFacets'

export type {Facet}

/**
 * Filter buttons above the products, e.g. on collection pages. (Section pages put the filters in their header instead.)
 * With `aside`, computers get a sticky left column (the aside, then the filters) and the products start at the top on the right;
 * smaller screens keep the filters above the products and don't show the aside.
 */
export default function ProductGrid({
  products,
  currency,
  facets,
  aside,
  asideEnd,
}: {
  products: Product[]
  currency: string
  facets: Facet[]
  aside?: ReactNode
  /** shown in the side column under the filters */
  asideEnd?: ReactNode
}) {
  const {options, selection, select, shown} = useFacets(products, facets)
  const count = (
    <p className={`mt-3 px-5 text-sm text-muted sm:mt-5 ${aside ? 'lg:mt-0 lg:px-0' : 'mx-auto max-w-[1240px]'}`} aria-live="polite">
      {shown.length} pieces
    </p>
  )
  if (!aside) {
    return (
      <>
        <div className="mx-auto max-w-[1240px] sm:px-5">
          <FilterRows options={options} selection={selection} onSelect={select} />
        </div>
        {count}
        <ProductList products={shown} currency={currency} />
      </>
    )
  }
  return (
    <div className="mx-auto max-w-[1240px] lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-16 lg:px-5 lg:pt-8">
      <aside className="sm:px-5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:px-0 lg:pb-8 lg:pr-5 lg:[scrollbar-width:thin]">
        <div className="hidden lg:block">{aside}</div>
        <FilterRows options={options} selection={selection} onSelect={select} side />
        {asideEnd && <div className="hidden lg:block">{asideEnd}</div>}
      </aside>
      <div>
        {count}
        <ProductList products={shown} currency={currency} bare />
      </div>
    </div>
  )
}
