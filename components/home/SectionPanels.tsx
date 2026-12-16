'use client'
import Link from 'next/link'
import {useReveal} from '@/components/ui/Reveal'
import Pic from '@/components/ui/Pic'
import type {Section, SectionPhoto} from '@/lib/types'

export type Panel = {slug: Section; label: string; photo: SectionPhoto; count: number}

/** Women · Men · Kids · Accessories as tall photo panels: stacked on phones, 2×2 on tablets, one row on desktop where the hovered one widens. */
export default function SectionPanels({panels}: {panels: Panel[]}) {
  const ref = useReveal<HTMLDivElement>(0.15)
  return (
    <div ref={ref} className="panels flex h-auto flex-col gap-1.5 md:flex-row md:flex-wrap lg:h-[clamp(480px,78vh,760px)] lg:flex-nowrap">
      {panels.map((p, i) => (
        <Link
          key={p.slug}
          href={`/${p.slug}`}
          className="panel group relative block h-[min(100vw,440px)] overflow-hidden bg-[#eef0f2] md:h-[min(62vw,560px)] md:basis-[calc(50%-3px)] lg:h-full lg:basis-0"
          style={{'--i': i} as React.CSSProperties}
        >
          <Pic
            img={p.photo.image}
            alt={`Celeste ${p.label.toLowerCase()}`}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.06]"
            pos="50% 12%"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#04233a]/80 via-[#04233a]/10 via-45% to-transparent transition-opacity duration-500 group-hover:opacity-90" />
          <span className="absolute left-5 top-5 rounded-full bg-white/85 px-3.5 py-1.5 text-xs tracking-[.14em] text-ink backdrop-blur">
            {p.count} PIECES
          </span>
          <div className="absolute inset-x-0 bottom-0 p-[clamp(20px,3vw,40px)] text-white">
            <h3 className="text-[clamp(38px,3.4vw,64px)] text-white [text-shadow:0_2px_20px_rgba(0,0,0,.3)]">{p.label}</h3>
            {p.photo.text && <p className="mt-1 max-w-[22em] text-[clamp(15px,1.2vw,17px)] text-white/90">{p.photo.text}</p>}
            <span className="mt-4 inline-flex items-center gap-2 border-b border-white/60 pb-1 text-[15px] font-medium tracking-wide transition-all duration-500 group-hover:gap-4 group-hover:border-white">
              Shop {p.label.toLowerCase()} <span aria-hidden="true">→</span>
            </span>
          </div>
        </Link>
      ))}
    </div>
  )
}
