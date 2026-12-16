/** Full-height photo with the headline revealed word by word once the intro has finished (body.ready). */
export default function Hero({title, text}: {title: string; text?: string}) {
  return (
    <section className="relative flex min-h-[min(88vh,860px)] items-end overflow-hidden bg-[#0a2438] text-white">
      <div className="hbg absolute inset-0" aria-hidden="true">
        {/* the first big picture on the page: loaded early, smaller file on phones */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/intro/hero.webp"
          srcSet="/intro/hero-800.webp 800w, /intro/hero.webp 1288w"
          sizes="100vw"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-[center_40%]"
        />
      </div>
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-transparent from-40% to-[#031c2e]/75" />
      <div className="relative z-[2] mx-auto w-full max-w-[1240px] px-5 py-[clamp(28px,6vw,72px)]">
        <h1 className="max-w-[11em] text-[clamp(42px,7vw,84px)] text-white [text-shadow:0_2px_24px_rgba(0,0,0,.35)]">
          {title.split(' ').map((w, i) => (
            <span key={i}>
              <span className="word">
                <i style={{transitionDelay: `${0.15 + i * 0.09}s`}}>{w}</i>
              </span>{' '}
            </span>
          ))}
        </h1>
        {text && <p className="fx mb-6 mt-4 max-w-[30em] text-lg text-[#f1ece2]">{text}</p>}
        <div className="fx flex flex-wrap gap-2.5">
          <a href="#shop" className="pill bg-ivory text-blue hover:bg-terra hover:text-white">
            SHOP NOW
          </a>
          <a href="#collections" className="pill border-[1.5px] border-white/80 text-white hover:bg-white/15">
            The collections
          </a>
        </div>
      </div>
      <span
        className="scrollcue absolute bottom-7 right-6 z-[2] hidden flex-col items-center gap-2.5 text-xs tracking-[.18em] text-[#f1ece2] sm:flex"
        aria-hidden="true"
      >
        SCROLL
      </span>
    </section>
  )
}
