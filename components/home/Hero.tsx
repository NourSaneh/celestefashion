import HeroCarousel, {type Slide} from './HeroCarousel'

/**
 * Swipeable looks from Women, Men and Kids (the list lives in heroLooks.ts).
 * Computers: three photos side by side fill the hero, with the headline and buttons on an ivory strip below.
 * Phones: one photo at a time, with the headline and buttons underneath.
 * The text fades in once the intro has finished (body.ready).
 */
export default function Hero({eyebrow, title, text, slides}: {eyebrow?: string; title: string; text?: string; slides: Slide[]}) {
  return (
    <section className="bg-ivory">
      <div className="relative aspect-[4/5] max-h-[72vh] w-full overflow-hidden bg-[#eef0f2] lg:aspect-auto lg:h-[min(70vh,720px)] lg:max-h-none">
        <HeroCarousel slides={slides} />
      </div>

      {/* with a description: headline left, description and buttons right. Without one: everything centred */}
      <div
        className={`fx mx-auto max-w-[1240px] px-5 py-[clamp(36px,7vw,88px)] sm:px-8 lg:px-5 lg:py-14 ${
          text ? 'lg:grid lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16' : 'flex flex-col items-center text-center'
        }`}
      >
        <div className={text ? '' : 'flex flex-col items-center'}>
          {eyebrow && <p className="text-[13px] font-medium uppercase tracking-[.22em] text-rose-ink">{eyebrow}</p>}
          <h1 className="mt-4 max-w-[13em] text-[clamp(34px,4vw,54px)] leading-[1.08] text-blue">{title}</h1>
        </div>
        <div>
          {text && <p className="mt-5 max-w-[30em] text-[17px] leading-relaxed text-muted lg:mt-0">{text}</p>}
          <div className={`mt-8 flex flex-wrap gap-2.5 ${text ? 'lg:mt-6' : 'justify-center'}`}>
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
