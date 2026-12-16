'use client'
import Link from 'next/link'
import {useState} from 'react'
import FilterRows from '@/components/catalog/FilterRows'
import ProductList from '@/components/catalog/ProductList'
import {useFacets, type Facet} from '@/components/catalog/useFacets'
import {SECTIONS} from '@/lib/catalog'
import type {Product, Section} from '@/lib/types'
import Breadcrumbs from './Breadcrumbs'

/**
 * The top of a section page with every control in one place, next to the title:
 * section tabs (Women · Men · Kids · Accessories), the filter rows and a live piece count.
 * The products follow underneath. `photo` is the arched picture on the left.
 */
export default function SectionBrowser({
  section,
  label,
  tagline,
  photo,
  products,
  currency,
  facets,
}: {
  section: Section
  label: string
  tagline?: string
  photo: React.ReactNode
  products: Product[]
  currency: string
  facets: Facet[]
}) {
  const {options, selection, select, clear, active, shown} = useFacets(products, facets)
  // phones: the filter rows fold away behind a "Filters" button so products show on the first screen
  const [open, setOpen] = useState(false)
  const activeCount = Object.values(selection).filter(Boolean).length
  const hasFilters = Object.keys(options).length > 0
  return (
    <>
      <section className="mx-auto grid max-w-[1240px] items-center gap-x-[clamp(28px,4vw,64px)] gap-y-6 px-5 pb-3 pt-4 sm:pb-6 sm:pt-6 lg:grid-cols-[minmax(0,.62fr)_minmax(0,1.38fr)] lg:pb-10 lg:pt-10">
        {photo}
        <div className="min-w-0">
          <div className="hidden sm:block">
            <Breadcrumbs title={label} />
          </div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5 sm:gap-x-5 sm:gap-y-1">
            <h1 className="text-[clamp(38px,7vw,88px)] leading-none">{label}</h1>
            {tagline && <p className="font-serif text-[clamp(17px,2.2vw,26px)] italic text-terra-ink">{tagline}</p>}
          </div>

          <div className="mt-4 rounded-2xl border border-line bg-card/70 p-2.5 shadow-[0_18px_40px_-30px_rgba(7,85,138,.35)] sm:mt-6 sm:p-5">
            {/* section tabs */}
            <nav aria-label="Shop by section">
              <div className="flex gap-1 rounded-full border border-line bg-ivory p-1 sm:inline-flex">
                {SECTIONS.map((s) => {
                  const on = s.slug === section
                  return (
                    <Link
                      key={s.slug}
                      href={`/${s.slug}`}
                      aria-current={on ? 'page' : undefined}
                      className={`flex min-h-9 flex-1 items-center justify-center whitespace-nowrap rounded-full px-1.5 text-[13.5px] transition-colors sm:min-h-10 sm:flex-none sm:px-5 sm:text-[15px] ${on ? 'bg-blue text-ivory' : 'hover:bg-card hover:text-blue'}`}
                    >
                      {s.label}
                    </Link>
                  )
                })}
              </div>
            </nav>

            {hasFilters && (
              <div id="filters" className={`mt-3 border-t border-line pt-3 sm:mt-4 sm:block sm:pt-4 ${open ? '' : 'hidden'}`}>
                <FilterRows options={options} selection={selection} onSelect={select} edge="px-2.5 sm:px-0" bleed="-mx-2.5" />
              </div>
            )}

            <div className="mt-2.5 flex items-center gap-3 border-t border-line pt-2.5 text-[13px] sm:mt-4 sm:pt-3">
              {hasFilters && (
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls="filters"
                  onClick={() => setOpen(!open)}
                  className="flex min-h-9 items-center gap-2 rounded-full border border-line bg-ivory px-3.5 text-[14px] sm:hidden"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="text-blue">
                    <path d="M2 4h12M4.5 8h7M7 12h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                  {open ? 'Hide filters' : 'Filters'}
                  {activeCount > 0 && (
                    <span className="grid size-5 place-items-center rounded-full bg-blue text-[11px] text-ivory">{activeCount}</span>
                  )}
                </button>
              )}
              <span className="tracking-[.08em] text-muted" aria-live="polite">
                {shown.length} {shown.length === 1 ? 'PIECE' : 'PIECES'}
              </span>
              {active && (
                <button
                  type="button"
                  onClick={clear}
                  className="ml-auto min-h-8 text-blue underline underline-offset-4 hover:text-terra sm:ml-0"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
      <ProductList products={shown} currency={currency} />
    </>
  )
}
