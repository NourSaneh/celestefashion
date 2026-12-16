import type {Product} from '@/lib/types'
import ProductCard from './ProductCard'

/** The product grid: 2 per row on phones, as many 230px+ columns as fit on larger screens. */
export default function ProductList({products, currency}: {products: Product[]; currency: string}) {
  return (
    <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-3 gap-y-8 px-4 pb-16 pt-4 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))] sm:gap-x-[22px] sm:gap-y-10 sm:px-5 sm:pb-20">
      {products.map((p, i) => (
        <ProductCard key={p.slug} p={p} currency={currency} i={Math.min(i, 12)} priority={i < 4} />
      ))}
      {products.length === 0 && <p className="text-muted">Nothing here yet.</p>}
    </div>
  )
}
