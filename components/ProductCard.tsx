'use client'
import Link from 'next/link'
import {useState} from 'react'
import type {Product} from '@/lib/types'
import Pic from './Pic'
import Price from './Price'

// cards are ~260px wide on desktop, full width (minus gutters) on small phones
const CARD_SIZES = '(max-width: 540px) 92vw, (max-width: 900px) 45vw, 280px'

export default function ProductCard({p, currency, i, priority = false}: {p: Product; currency: string; i: number; priority?: boolean}) {
  const [c, setC] = useState(0)
  const colour = p.colours[c]
  const img = colour.images[0]
  const href = `/p/${p.slug}`
  return (
    <article className="pc group" style={{animationDelay: `${i * 0.06}s`}}>
      <Link href={href} className="relative block aspect-[3/4] overflow-hidden rounded bg-[#e9f2f7]">
        <Pic
          key={img.src}
          img={img}
          alt={`${p.name}, ${colour.name}`}
          sizes={CARD_SIZES}
          priority={priority}
          className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-105"
          pos={['Caps', 'Bags', 'Home', 'Pareos'].includes(p.type ?? '') ? '50% 50%' : img.pos}
        />
        {colour.images[1] && (
          // second photo fades in on hover
          <Pic img={colour.images[1]} alt="" sizes={CARD_SIZES} className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        )}
        <span className="absolute left-3 top-3 flex gap-1.5">
          {p.soldOut && <span className="rounded-full bg-ink/85 px-3 py-1 text-xs tracking-wider text-white">SOLD OUT</span>}
          {p.featured && !p.soldOut && <span className="rounded-full bg-terra px-3 py-1 text-xs tracking-wider text-white">NEW</span>}
        </span>
      </Link>
      <h3 className="mt-3.5 text-[23px]">
        <Link href={href} className="hover:underline hover:decoration-terra hover:underline-offset-4">
          {p.name}
        </Link>
      </h3>
      <div className="mt-1 flex items-baseline justify-between gap-3">
        {p.code && <span className="text-xs tracking-[.14em] text-muted">{p.code}</span>}
        <Price price={p.price} sale={p.salePrice} currency={currency} className="text-[15px]" />
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5" role="group" aria-label="Colours">
        {p.colours.map((col, j) => (
          <button
            key={col.name + j}
            type="button"
            aria-label={col.name}
            aria-pressed={j === c}
            onClick={() => setC(j)}
            className={`size-[34px] rounded-full border-[3px] border-ivory transition-shadow ${j === c ? 'shadow-[0_0_0_2px_var(--color-blue)]' : 'shadow-[0_0_0_1px_var(--color-line)]'}`}
            style={{background: col.hex}}
          />
        ))}
        <span className="ml-1 text-[13px] text-muted">{p.colours.length > 1 ? `${p.colours.length} colours` : colour.name}</span>
      </div>
      {p.sizes.length > 0 && <p className="mt-2 text-[13px] tracking-wide text-muted">{p.sizes.join(' · ')}</p>}
    </article>
  )
}
