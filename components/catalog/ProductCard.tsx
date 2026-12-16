'use client'
import Link from 'next/link'
import {useState} from 'react'
import {CENTRED_PHOTO_TYPES} from '@/lib/catalog'
import type {Product} from '@/lib/types'
import Pic from '@/components/ui/Pic'
import {loadImage, noPlaceholder, useLoadedImage} from '@/components/ui/useLoadedImage'
import Price from './Price'

// cards are ~260px wide on desktop, full width (minus gutters) on small phones
const CARD_SIZES = '(max-width: 640px) 47vw, (max-width: 900px) 33vw, 280px'

const MAX_DOTS = 4

export default function ProductCard({p, currency, i, priority = false}: {p: Product; currency: string; i: number; priority?: boolean}) {
  const [c, setC] = useState(0)
  const colour = p.colours[c]
  // the photo on screen changes only once the chosen colour's photo has loaded (no placeholder flash)
  const img = useLoadedImage(colour.images[0], CARD_SIZES)
  const href = `/p/${p.slug}`
  // on first hover/touch, fetch the other colours' photos in the background so switching is instant
  const warm = () => p.colours.forEach((col) => col.images[0] && loadImage(col.images[0], CARD_SIZES))
  return (
    <article className="pc group" style={{animationDelay: `${i * 0.06}s`}} onPointerEnter={warm} onFocus={warm}>
      {/* prefetch on hover/tap only: a grid of ~90 cards would otherwise download ~90 product pages while scrolling */}
      <Link href={href} prefetch={false} className="relative block aspect-[3/4] overflow-hidden rounded bg-[#e9f2f7]">
        <Pic
          img={img}
          alt={`${p.name}, ${colour.name}`}
          sizes={CARD_SIZES}
          priority={priority}
          className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-105"
          pos={CENTRED_PHOTO_TYPES.includes(p.type ?? '') ? '50% 50%' : img.pos}
        />
        {colour.images[1] && (
          // second photo fades in on hover
          <Pic
            img={noPlaceholder(colour.images[1])}
            alt=""
            sizes={CARD_SIZES}
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
        <span className="absolute left-2 top-2 flex gap-1.5 sm:left-3 sm:top-3">
          {p.soldOut && <span className="rounded-full bg-ink/85 px-3 py-1 text-xs tracking-wider text-white">SOLD OUT</span>}
          {p.featured && !p.soldOut && <span className="rounded-full bg-rose-ink px-3 py-1 text-xs tracking-wider text-white">NEW</span>}
        </span>
      </Link>
      <h3 title={p.name} className="mt-3 line-clamp-2 min-h-[2.5em] text-[15px] leading-[1.25] sm:mt-3.5 sm:text-[17px]">
        <Link href={href} prefetch={false} className="transition-colors hover:text-rose-ink">
          {p.name}
        </Link>
      </h3>
      <div className="mt-1 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
        {p.code && <span className="text-xs tracking-[.14em] text-muted">{p.code}</span>}
        <Price price={p.price} sale={p.salePrice} currency={currency} className="text-sm sm:text-[15px]" />
      </div>
      <div className="mt-2 flex items-center gap-1 sm:mt-2.5 sm:gap-1.5" role="group" aria-label="Colours">
        {/* up to 4 colour dots on one line; the rest are counted (all of them are on the product page) */}
        {p.colours.slice(0, MAX_DOTS).map((col, j) => (
          <button
            key={col.name + j}
            type="button"
            aria-label={col.name}
            aria-pressed={j === c}
            onClick={() => setC(j)}
            className={`size-7 flex-none rounded-full border-[3px] border-ivory transition-shadow sm:size-[34px] ${j === c ? 'shadow-[0_0_0_2px_var(--color-blue)]' : 'shadow-[0_0_0_1px_var(--color-line)]'}`}
            style={{background: col.hex}}
          />
        ))}
        <span className="ml-0.5 min-w-0 truncate text-xs text-muted sm:ml-1 sm:text-[13px]">
          {p.colours.length > MAX_DOTS
            ? `+${p.colours.length - MAX_DOTS}`
            : p.colours.length > 1
              ? `${p.colours.length} colours`
              : colour.name}
        </span>
      </div>
      {p.sizes.length > 0 && <p className="mt-1.5 text-xs tracking-wide text-muted sm:mt-2 sm:text-[13px]">{p.sizes.join(' · ')}</p>}
    </article>
  )
}
