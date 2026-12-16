import HeroCarousel, {type Slide} from './HeroCarousel'

/**
 * Split hero: a calm ivory panel with the headline and buttons, and swipeable looks from Women, Men and Kids
 * (the list lives in heroLooks.ts). On phones the photos come first and the text sits underneath.
 * The text fades in once the intro has finished (body.ready).
 */
export default function Hero({title, text, slides}: {title: string; text?: string; slides: Slide[]}) {
  return (
    <section className="grid bg-ivory lg:min-h-[min(86vh,820px)] lg:grid-cols-[1fr_minmax(0,42%)]">
      <div className="relative order-1 aspect-[4/5] max-h-[72vh] w-full overflow-hidden bg-[#eef0f2] lg:order-2 lg:aspect-auto lg:max-h-none">
        <HeroCarousel slides={slides} />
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
