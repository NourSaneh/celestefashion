'use client'
import {useEffect, useRef, useState} from 'react'
import type {Product} from '@/lib/types'
import ProductCard from './ProductCard'

/** Cards drawn at first; more are added as the visitor scrolls near the end, so long lists stay quick on phones. */
const BATCH = 24

/** The product grid: 2 per row on phones, as many 230px+ columns as fit on larger screens. `bare` drops the page-width container (when it sits in a column). */
export default function ProductList({products, currency, bare = false}: {products: Product[]; currency: string; bare?: boolean}) {
  const [limit, setLimit] = useState(BATCH)
  const end = useRef<HTMLDivElement>(null)

  // a new filter selection starts from the top again
  useEffect(() => setLimit(BATCH), [products])

  useEffect(() => {
    if (limit >= products.length || !end.current) return
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setLimit((n) => n + BATCH), {rootMargin: '1200px 0px'})
    io.observe(end.current)
    return () => io.disconnect()
  }, [limit, products.length])

  return (
    <section
      aria-label="Products"
      className={bare ? 'px-4 pb-16 pt-4 sm:px-5 sm:pb-20 lg:px-0' : 'mx-auto max-w-[1240px] px-4 pb-16 pt-4 sm:px-5 sm:pb-20'}
    >
      <h2 className="sr-only">Products</h2>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))] sm:gap-x-[22px] sm:gap-y-10">
        {products.slice(0, limit).map((p, i) => (
          <ProductCard key={p.slug} p={p} currency={currency} i={Math.min(i % BATCH, 8)} priority={i < 4} />
        ))}
      </div>
      {products.length === 0 && <p className="text-muted">Nothing here yet.</p>}
      {limit < products.length && <div ref={end} aria-hidden="true" className="h-px" />}
    </section>
  )
}
