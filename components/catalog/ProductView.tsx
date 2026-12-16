'use client'
import {useEffect, useState} from 'react'
import type {Product} from '@/lib/types'
import {whatsappLink} from '@/lib/format'
import Pic from '@/components/ui/Pic'
import {loadImage, useLoadedImage} from '@/components/ui/useLoadedImage'

const MAIN_SIZES = '(max-width: 768px) 92vw, 55vw'
import Price from './Price'

export default function ProductView({p, currency, whatsapp, url}: {p: Product; currency: string; whatsapp?: string; url: string}) {
  const [c, setC] = useState(0)
  const [i, setI] = useState(0)
  const [size, setSize] = useState<string | null>(p.sizes.length === 1 ? p.sizes[0] : null)
  const colour = p.colours[c]
  const imgs = colour.images
  // the big photo changes only once the chosen photo has loaded (no placeholder flash)
  const img = useLoadedImage(imgs[Math.min(i, imgs.length - 1)], MAIN_SIZES)
  // fetch the other big photos in the background after the page has loaded, so clicking through is instant
  useEffect(() => {
    const t = setTimeout(() => p.colours.forEach((col) => col.images.forEach((im) => loadImage(im, MAIN_SIZES))), 1500)
    return () => clearTimeout(t)
  }, [p])

  const msg = [
    `Hi Celeste! I'm interested in the ${p.name}${p.code ? ` (${p.code})` : ''}`,
    colour ? ` in ${colour.name}` : '',
    size ? `, size ${size}` : '',
    `.\n${url}`,
  ].join('')
  const wa = whatsappLink(whatsapp, msg)

  return (
    <div className="mx-auto grid max-w-[1240px] gap-7 px-5 pb-12 pt-5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-16 md:py-16">
      {/* gallery */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        {imgs.length > 1 && (
          <div className="flex gap-2 overflow-x-auto sm:flex-col" role="group" aria-label="Photos">
            {imgs.map((im, j) => (
              <button
                key={j}
                type="button"
                aria-label={`Photo ${j + 1}`}
                aria-pressed={j === i}
                onClick={() => setI(j)}
                className={`w-16 flex-none overflow-hidden rounded border-2 sm:w-20 ${j === i ? 'border-blue' : 'border-transparent'}`}
              >
                <Pic img={im} alt="" sizes="80px" className="aspect-[3/4] w-full object-cover" />
              </button>
            ))}
          </div>
        )}
        <div className="relative flex-1 overflow-hidden rounded bg-[#e9f2f7]">
          <Pic
            key={img.base ?? img.file ?? img.small}
            img={img}
            large
            priority
            alt={`${p.name}, ${colour.name}`}
            sizes={MAIN_SIZES}
            className="aspect-[3/4] w-full animate-[pcin_.6s_ease_both] object-cover"
          />
          {p.soldOut && (
            <span className="absolute left-4 top-4 rounded-full bg-ink/85 px-3.5 py-1.5 text-xs tracking-wider text-white">SOLD OUT</span>
          )}
        </div>
      </div>

      {/* details */}
      <div className="md:pt-6">
        <p className="text-xs tracking-[.16em] text-muted">{[p.code, p.audience.join(' · '), p.type].filter(Boolean).join('  ·  ')}</p>
        <h1 className="mt-2 text-[clamp(26px,3.6vw,42px)]">{p.name}</h1>
        <Price price={p.price} sale={p.salePrice} currency={currency} className="mt-4 text-xl" />

        <div className="mt-6 sm:mt-8">
          <p className="text-sm text-muted">
            Colour: <span className="text-ink">{colour.name}</span>
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Colours">
            {p.colours.map((col, j) => (
              <button
                key={col.name + j}
                type="button"
                aria-label={col.name}
                aria-pressed={j === c}
                onClick={() => (setC(j), setI(0))}
                className={`size-11 rounded-full border-4 border-ivory ${j === c ? 'shadow-[0_0_0_2px_var(--color-blue)]' : 'shadow-[0_0_0_1px_var(--color-line)]'}`}
                style={{background: col.hex}}
              />
            ))}
          </div>
        </div>

        {p.sizes.length > 0 && (
          <div className="mt-7">
            <p className="text-sm text-muted">
              Size
              {size ? (
                <>
                  : <span className="text-ink">{size}</span>
                </>
              ) : (
                ''
              )}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Sizes">
              {p.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={size === s}
                  onClick={() => setSize(size === s && p.sizes.length > 1 ? null : s)}
                  className={`min-h-11 min-w-14 rounded-full border px-4 text-sm tracking-wide transition-colors ${size === s ? 'border-blue bg-blue text-ivory' : 'border-line hover:border-blue'}`}
                >
                  {s}
                </button>
              ))}
            </div>
            {p.fit && <p className="mt-2.5 text-sm text-muted">{p.fit}</p>}
          </div>
        )}

        <div className="mt-9">
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className={`pill w-full gap-2.5 sm:w-auto ${p.soldOut ? 'bg-ink/80 text-white' : 'bg-[#1f9d55] text-white hover:bg-[#178246]'}`}
            >
              <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.6-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" />
              </svg>
              {p.soldOut ? 'Ask about restock' : 'Ask on WhatsApp'}
            </a>
          ) : (
            <p className="rounded-lg border border-dashed border-line p-4 text-sm text-muted">
              Add your WhatsApp number in the dashboard (Site settings) to show the order button here.
            </p>
          )}
          {wa && !size && p.sizes.length > 1 && (
            <p className="mt-2 text-sm text-muted">Pick a size and it will be added to your message.</p>
          )}
        </div>

        {(p.description || p.features?.length || p.fabric || p.care || p.madeIn) && (
          <div className="mt-10 divide-y divide-line border-y border-line">
            {p.description && <p className="whitespace-pre-line py-5 leading-relaxed">{p.description}</p>}
            {(p.features?.length ?? 0) > 0 && (
              <ul className="list-disc space-y-1 py-5 pl-5 marker:text-rose">
                {p.features!.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
            {(p.fabric || p.madeIn) && (
              <dl className="grid grid-cols-[6.5rem_1fr] gap-y-2 py-5 text-[15px] sm:grid-cols-[8rem_1fr]">
                {p.fabric && (
                  <>
                    <dt className="text-muted">Fabric</dt>
                    <dd>{p.fabric}</dd>
                  </>
                )}
                {p.madeIn && (
                  <>
                    <dt className="text-muted">Made in</dt>
                    <dd>{p.madeIn}</dd>
                  </>
                )}
              </dl>
            )}
            {p.care && (
              <details className="group py-5">
                <summary className="cursor-pointer list-none font-medium">
                  Care <span className="float-right transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 whitespace-pre-line text-[15px] text-muted">{p.care}</p>
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
