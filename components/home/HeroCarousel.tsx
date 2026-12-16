'use client'
import Link from 'next/link'
import {useCallback, useEffect, useRef, useState} from 'react'
import {sectionLabel} from '@/lib/catalog'
import type {HeroLook} from './heroLooks'

export type Slide = HeroLook & {href?: string}

const AUTOPLAY_MS = 5500

const slideWidth = (el: HTMLElement) => (el.firstElementChild as HTMLElement | null)?.offsetWidth || el.clientWidth || 1

/**
 * Swipeable photos (native scroll-snap, so it feels right on phones), with dots, arrows on bigger
 * screens, and a gentle autoplay that stops for good as soon as the visitor touches it.
 */
export default function HeroCarousel({slides}: {slides: Slide[]}) {
  const track = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true) // turned off on any interaction or with reduced motion
  const [hover, setHover] = useState(false)
  const n = slides.length

  const [perView, setPerView] = useState(1) // 1 photo on phones, 3 side by side on computers
  const stops = Math.max(n - perView + 1, 1) // how many positions the strip can scroll to

  const goTo = useCallback(
    (i: number, smooth = true) => {
      const el = track.current
      if (!el) return
      el.scrollTo({left: (((i % stops) + stops) % stops) * slideWidth(el), behavior: smooth ? 'smooth' : 'auto'})
    },
    [stops],
  )

  // which position is showing, and how many photos fit side by side
  useEffect(() => {
    const el = track.current
    if (!el) return
    const measure = () => {
      setPerView(Math.max(1, Math.round(el.clientWidth / slideWidth(el))))
      setActive(Math.round(el.scrollLeft / slideWidth(el)))
    }
    measure()
    el.addEventListener('scroll', measure, {passive: true})
    window.addEventListener('resize', measure)
    return () => {
      el.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setAuto(false)
  }, [])

  // autoplay, paused while hovered or while the tab is hidden
  useEffect(() => {
    if (!auto || hover || stops < 2) return
    const t = window.setInterval(() => {
      if (!document.hidden) goTo(active + 1)
    }, AUTOPLAY_MS)
    return () => window.clearInterval(t)
  }, [auto, hover, active, stops, goTo])

  // fetch the other photos once the page has settled, so autoplay never shows an empty frame
  useEffect(() => {
    const t = window.setTimeout(() => {
      const w = window.innerWidth >= 1400 ? '' : '-640'
      slides.slice(1).forEach((s) => (new Image().src = `/hero/${s.file}${w}.webp`))
    }, 2000)
    return () => window.clearTimeout(t)
  }, [slides])

  const stop = () => setAuto(false)

  return (
    <div
      className="absolute inset-0"
      role="region"
      aria-roledescription="carousel"
      aria-label="Looks from the collection"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onTouchStart={stop}
      onFocus={stop}
    >
      <div
        ref={track}
        className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s, i) => (
          <div
            key={s.file}
            className="relative h-full w-full shrink-0 snap-start snap-always lg:w-1/3 lg:border-l-2 lg:border-ivory lg:first:border-l-0"
            style={{background: s.bg}}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}: ${sectionLabel(s.section)}`}
            inert={i < active || i >= active + perView ? true : undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/hero/${s.file}.webp`}
              srcSet={`/hero/${s.file}-640.webp 640w, /hero/${s.file}.webp 1000w`}
              sizes="(min-width: 1400px) 34vw, (min-width: 1024px) 640px, 100vw"
              alt={s.alt}
              fetchPriority={i === 0 ? 'high' : 'low'}
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
              className="absolute inset-0 h-full w-full select-none object-cover object-top"
            />
            <Link
              href={`/${s.section}`}
              prefetch={false}
              className="absolute left-4 top-4 inline-flex min-h-9 items-center rounded-full bg-ivory/90 px-3.5 shadow-[0_1px_6px_rgba(4,56,105,.12)] text-[12px] font-medium uppercase tracking-[.16em] text-blue backdrop-blur-sm transition-colors hover:text-rose-ink sm:left-6 sm:top-6"
            >
              {sectionLabel(s.section)}
            </Link>
            {s.href && (
              <Link
                href={s.href}
                prefetch={false}
                className="absolute bottom-14 right-4 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-ivory/90 px-4 shadow-[0_1px_6px_rgba(4,56,105,.12)] text-[13px] font-medium tracking-[.04em] text-blue backdrop-blur-sm transition-colors hover:bg-ivory hover:text-rose-ink sm:bottom-16 sm:right-6"
              >
                Shop this look <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        ))}
      </div>

      {stops > 1 && (
        <>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1 sm:bottom-6">
            {slides.slice(0, stops).map((s, i) => (
              <button
                key={s.file}
                type="button"
                aria-label={`Show look ${i + 1}`}
                aria-current={i === active ? 'true' : undefined}
                onClick={() => {
                  stop()
                  goTo(i)
                }}
                className="grid size-8 place-items-center"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${i === active ? 'w-6 bg-blue' : 'w-1.5 bg-blue/25'}`}
                />
              </button>
            ))}
          </div>
          {[-1, 1].map((d) => (
            <button
              key={d}
              type="button"
              aria-label={d < 0 ? 'Previous look' : 'Next look'}
              onClick={() => {
                stop()
                goTo(active + d)
              }}
              className={`absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-ivory/85 text-blue backdrop-blur-sm transition-colors hover:bg-ivory hover:text-rose-ink lg:grid ${
                d < 0 ? 'left-5' : 'right-5'
              }`}
            >
              <span aria-hidden="true" className="text-lg">
                {d < 0 ? '←' : '→'}
              </span>
            </button>
          ))}
        </>
      )}
    </div>
  )
}
