'use client'
import Link from 'next/link'
import {useReveal} from '@/components/ui/Reveal'
import type {Collection} from '@/lib/types'
import Pic from '@/components/ui/Pic'

/** A collection shown as a pinned fabric sample with pinked (zig-zag) edges. */
export default function Swatch({c, i = 0, size = 'md'}: {c: Collection; i?: number; size?: 'md' | 'lg'}) {
  const ref = useReveal<HTMLAnchorElement>(0.2)
  const tilt = [-3, 2.5, -1.5, 3, -2.5][i % 5]
  return (
    <Link
      ref={ref}
      href={`/${c.slug}`}
      className={`swatch-card rv group block text-center ${size === 'lg' ? 'pointer-events-none' : ''}`}
      style={{transitionDelay: `${i * 0.08}s`, '--r': `${tilt}deg`} as React.CSSProperties}
    >
      <div className="swatch-tilt relative mx-auto">
        <span className="swatch-pin" aria-hidden="true" />
        <div className="zz-x">
          <div className="zz-y aspect-square overflow-hidden bg-card">
            <Pic
              img={c.swatch}
              alt={`${c.title} print`}
              sizes={size === 'lg' ? '360px' : '(max-width: 640px) 45vw, 240px'}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          </div>
        </div>
      </div>
      {size === 'md' && (
        <>
          <h3 className="mt-6 text-[28px]">{c.title}</h3>
          {c.subtitle && <p className="font-serif text-lg italic text-terra-ink">{c.subtitle}</p>}
          {c.count != null && <p className="mt-1 text-xs tracking-[.14em] text-muted">{c.count} PIECES</p>}
        </>
      )}
    </Link>
  )
}
