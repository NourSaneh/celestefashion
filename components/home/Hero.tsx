import Link from 'next/link'

/** The photo for the homepage hero, and the product the model is wearing (used for "Shop this look"). */
export const HERO_LOOK = {
  slug: 'carretto-high-low-halter-maxi',
  src: '/intro/look.webp',
  srcSet: '/intro/look-640.webp 640w, /intro/look.webp 1000w',
  alt: 'Model holding out the skirt of the Carretto high-low halter maxi dress',
}

/**
 * Split hero: a calm ivory panel with the headline and buttons, and a model in one of the dresses.
 * On phones the photo comes first and the text sits underneath. The text fades in once the intro has finished (body.ready).
 */
export default function Hero({title, text, lookHref}: {title: string; text?: string; lookHref?: string}) {
  return (
    <section className="grid bg-ivory lg:min-h-[min(86vh,820px)] lg:grid-cols-[1fr_minmax(0,42%)]">
      <div className="relative order-1 aspect-[4/5] max-h-[72vh] w-full overflow-hidden bg-[#9fd3ea] lg:order-2 lg:aspect-auto lg:max-h-none">
        {/* the first big picture on the page: loaded early, smaller file on phones */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={HERO_LOOK.src}
          srcSet={HERO_LOOK.srcSet}
          sizes="(min-width: 1024px) 42vw, 100vw"
          alt={HERO_LOOK.alt}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        {lookHref && (
          <Link
            href={lookHref}
            prefetch={false}
            className="absolute bottom-4 right-4 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-ivory/90 px-4 text-[13px] font-medium tracking-[.04em] text-blue backdrop-blur-sm transition-colors hover:bg-ivory hover:text-rose-ink sm:bottom-6 sm:right-6"
          >
            Shop this look <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>

      <div className="order-2 flex items-center lg:order-1">
        <div className="fx w-full px-5 py-[clamp(36px,7vw,88px)] sm:px-8 lg:ml-auto lg:max-w-[640px] lg:pl-5 lg:pr-[clamp(32px,5vw,80px)]">
          <p className="text-[13px] font-medium uppercase tracking-[.22em] text-rose-ink">Italian resort wear</p>
          <h1 className="mt-4 max-w-[11em] text-[clamp(34px,4.6vw,60px)] leading-[1.08] text-blue">{title}</h1>
          {text && <p className="mt-5 max-w-[28em] text-[17px] leading-relaxed text-muted">{text}</p>}
          <div className="mt-8 flex flex-wrap gap-2.5">
            <a href="#shop" className="pill bg-blue text-ivory hover:bg-rose-ink">
              Shop now
            </a>
            <a href="#collections" className="pill border-[1.5px] border-blue/30 text-blue hover:border-blue">
              Collections
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
