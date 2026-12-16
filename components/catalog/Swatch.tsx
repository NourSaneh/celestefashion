import Link from 'next/link'
import Pic from '@/components/ui/Pic'
import type {Collection} from '@/lib/types'

/** A collection shown as a fabric sample with pinked (zig-zag) edges, its name and piece count underneath. */
export default function Swatch({c, size = 'md'}: {c: Collection; size?: 'md' | 'lg'}) {
  return (
    <Link href={`/${c.slug}`} className={`group block ${size === 'lg' ? 'pointer-events-none' : ''}`}>
      <div className="swatch-tilt relative">
        <div className="zz-x">
          <div className="zz-y aspect-square overflow-hidden bg-card">
            <Pic
              img={c.swatch}
              alt={`${c.title} print`}
              sizes={size === 'lg' ? '360px' : '(max-width: 640px) 45vw, 200px'}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        </div>
      </div>
      {size === 'md' && (
        <p className="mt-4">
          <span className="block font-serif text-[18px] font-medium leading-tight text-blue decoration-rose decoration-2 underline-offset-4 group-hover:underline">
            {c.title}
          </span>
          {c.count != null && <span className="mt-1 block text-xs tracking-[.1em] text-muted">{c.count} PIECES</span>}
        </p>
      )}
    </Link>
  )
}
