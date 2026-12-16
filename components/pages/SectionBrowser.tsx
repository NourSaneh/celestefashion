'use client'
import Link from 'next/link'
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
  return (
    <>
      <section className="mx-auto grid max-w-[1240px] items-center gap-x-[clamp(28px,4vw,64px)] gap-y-6 px-5 pb-6 pt-6 lg:grid-cols-[minmax(0,.62fr)_minmax(0,1.38fr)] lg:pb-10 lg:pt-10">
        {photo}
        <div className="min-w-0">
          <Breadcrumbs title={label} />
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <h1 className="text-[clamp(48px,7vw,88px)] leading-none">{label}</h1>
            {tagline && <p className="font-serif text-[clamp(20px,2.2vw,26px)] italic text-terra-ink">{tagline}</p>}
          </div>

          <div className="mt-6 rounded-2xl border border-line bg-card/70 p-3.5 shadow-[0_18px_40px_-30px_rgba(7,85,138,.35)] sm:p-5">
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
                      className={`flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-full px-1.5 text-[13.5px] transition-colors sm:flex-none sm:px-5 sm:text-[15px] ${on ? 'bg-blue text-ivory' : 'hover:bg-card hover:text-blue'}`}
                    >
                      {s.label}
                    </Link>
                  )
                })}
              </div>
            </nav>

            {Object.keys(options).length > 0 && (
              <div className="mt-4 border-t border-line pt-4">
                <FilterRows options={options} selection={selection} onSelect={select} edge="px-3.5 sm:px-0" bleed="-mx-3.5" />
              </div>
            )}

            <p
              className="mt-4 flex items-center gap-3 border-t border-line pt-3 text-[13px] tracking-[.08em] text-muted"
              aria-live="polite"
            >
              {shown.length} {shown.length === 1 ? 'PIECE' : 'PIECES'}
              {active && (
                <button
                  type="button"
                  onClick={clear}
                  className="min-h-8 tracking-normal text-blue underline underline-offset-4 hover:text-terra"
                >
                  Clear filters
                </button>
              )}
            </p>
          </div>
        </div>
      </section>
      <ProductList products={shown} currency={currency} />
    </>
  )
}
