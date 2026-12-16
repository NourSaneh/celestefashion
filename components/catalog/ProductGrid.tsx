'use client'
import type {Product} from '@/lib/types'
import FilterRows from './FilterRows'
import ProductList from './ProductList'
import {useFacets, type Facet} from './useFacets'

export type {Facet}

/** Filter buttons above the products, e.g. on collection pages. (Section pages put the filters in their header instead.) */
export default function ProductGrid({products, currency, facets}: {products: Product[]; currency: string; facets: Facet[]}) {
  const {options, selection, select, shown} = useFacets(products, facets)
  return (
    <>
      <div className="mx-auto max-w-[1240px] sm:px-5">
        <FilterRows options={options} selection={selection} onSelect={select} />
      </div>
      <p className="mx-auto mt-3 max-w-[1240px] px-5 text-sm text-muted sm:mt-5" aria-live="polite">
        {shown.length} pieces
      </p>
      <ProductList products={shown} currency={currency} />
    </>
  )
}
