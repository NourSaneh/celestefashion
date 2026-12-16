import Intro from '@/components/Intro'
import ProductCard from '@/components/ProductCard'
import Reveal from '@/components/Reveal'
import ShutterWindow from '@/components/ShutterWindow'
import Swatch from '@/components/Swatch'
import {whatsappLink} from '@/lib/format'
import {getCollections, getFeatured, getSettings} from '@/lib/data'
import {AUDIENCES} from '@/lib/types'

export const revalidate = 60

export default async function Home() {
  const [s, collections, featured] = await Promise.all([getSettings(), getCollections(), getFeatured()])
  const wa = whatsappLink(s.whatsapp, "Hi Celeste! I'd like to know more about your collection.")
  return (
    <>
      {/* hide the intro before paint for visitors who already saw it this session */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem('celeste-intro')==='1'&&!location.search.includes('intro')){document.documentElement.classList.add('intro-seen')}}catch(e){}`,
        }}
      />
      <Intro tagline={s.tagline} />

      {/* hero */}
      <section className="relative flex min-h-[min(88vh,860px)] items-end overflow-hidden bg-[#0a2438] text-white">
        <div className="hbg absolute inset-0 bg-[url(/intro/hero.webp)] bg-cover bg-[center_40%]" aria-hidden="true" />
        <div className="absolute inset-0 z-[1] bg-gradient-to-b from-transparent from-40% to-[#031c2e]/75" />
        <div className="relative z-[2] mx-auto w-full max-w-[1240px] px-5 py-[clamp(28px,6vw,72px)]">
          <h1 className="max-w-[11em] text-[clamp(42px,7vw,84px)] text-white [text-shadow:0_2px_24px_rgba(0,0,0,.35)]">
            {s.heroTitle.split(' ').map((w, i) => (
              <span key={i}>
                <span className="word">
                  <i style={{transitionDelay: `${0.15 + i * 0.09}s`}}>{w}</i>
                </span>{' '}
              </span>
            ))}
          </h1>
          {s.heroText && <p className="fx mb-6 mt-4 max-w-[30em] text-lg text-[#f1ece2]">{s.heroText}</p>}
          <div className="fx flex flex-wrap gap-2.5">
            <a href="#shop" className="pill bg-ivory text-blue hover:bg-terra hover:text-white">
              SHOP NOW
            </a>
            <a href="#collections" className="pill border-[1.5px] border-white/80 text-white hover:bg-white/15">
              The collections
            </a>
          </div>
        </div>
        <span className="scrollcue absolute bottom-7 right-6 z-[2] hidden flex-col items-center gap-2.5 text-xs tracking-[.18em] text-[#f1ece2] sm:flex" aria-hidden="true">
          SCROLL
        </span>
      </section>

      {/* three windows: Women · Men · Kids */}
      <section id="shop" className="mx-auto max-w-[1240px] px-5 py-[clamp(44px,7vw,88px)] text-center">
        <Reveal>
          <h2 className="text-[clamp(32px,4.4vw,50px)]">Open a window</h2>
          <p className="mb-14 mt-2 text-muted">Women, men and little ones: pick a window and step into summer.</p>
        </Reveal>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-[clamp(36px,5vw,64px)] px-[clamp(0px,2vw,24px)]">
          {AUDIENCES.map((a, i) => (
            <ShutterWindow key={a.slug} href={`/${a.slug}`} img={s.windows[a.slug].image} label={a.label} delay={0.35 + i * 0.35} fade>
              <h3 className="mt-5 text-[34px]">{a.label}</h3>
              {s.windows[a.slug].text && <p className="mx-auto mt-1 max-w-[24em] text-[15px] text-muted">{s.windows[a.slug].text}</p>}
              <span className="mt-2.5 inline-block border-b border-transparent font-medium text-terra transition group-hover:border-terra">Shop {a.label.toLowerCase()} →</span>
            </ShutterWindow>
          ))}
        </div>
      </section>

      {/* five collections as fabric swatches */}
      <section id="collections" className="board">
        <div className="mx-auto max-w-[1240px] px-5 py-[clamp(48px,7vw,96px)]">
          <Reveal className="text-center">
            <h2 className="text-[clamp(32px,4.4vw,50px)]">The collections</h2>
            <p className="mb-12 mt-2 text-muted">Five prints, pinned from our sample book.</p>
          </Reveal>
          <div className="grid grid-cols-2 gap-x-[clamp(18px,3vw,40px)] gap-y-12 sm:grid-cols-3 lg:grid-cols-5 [&>*:last-child:nth-child(odd)]:col-span-2 [&>*:last-child:nth-child(odd)]:mx-auto [&>*:last-child:nth-child(odd)]:w-1/2 sm:[&>*:last-child:nth-child(odd)]:col-span-1 sm:[&>*:last-child:nth-child(odd)]:w-auto">
            {collections.map((c, i) => (
              <Swatch key={c.slug} c={c} i={i} />
            ))}
          </div>
        </div>
      </section>

      {/* new this week */}
      {featured.length > 0 && (
        <section className="py-[clamp(48px,7vw,90px)]">
          <div className="mx-auto flex max-w-[1240px] items-end justify-between gap-4 px-5">
            <h2 className="text-[clamp(30px,4vw,46px)]">New this week</h2>
            <span className="text-sm text-muted">Swipe →</span>
          </div>
          <div className="strip mx-auto mt-8 flex max-w-[1240px] gap-[22px] overflow-x-auto px-5 pb-4">
            {featured.map((p, i) => (
              <div key={p.slug} className="w-[min(240px,70vw)] flex-none">
                <ProductCard p={p} currency={s.currency} i={i} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* story */}
      {s.storyTitle && (
        <section id="story" className="bg-blue text-ivory">
          <div className="mx-auto grid max-w-[1240px] items-center gap-10 px-5 py-[clamp(48px,7vw,90px)] md:grid-cols-2">
            <Reveal as="figure" className="m-0 aspect-[4/4.6] overflow-hidden rounded-[50%_50%_8px_8px/34%_34%_8px_8px] border-[10px] border-ivory/15 shadow-[0_40px_60px_-30px_rgba(0,0,0,.6)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/intro/town.webp" alt="Colourful houses of an Italian seaside village" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
            <Reveal>
              <h2 className="mb-5 text-[clamp(34px,4.6vw,54px)] text-ivory">{s.storyTitle}</h2>
              {s.storyText?.split(/\n\s*\n/).map((para, i) => (
                <p key={i} className="mb-3.5 max-w-[34em] text-[#dbe8f0]">
                  {para}
                </p>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {/* order on WhatsApp */}
      <section className="border-t border-line bg-card">
        <Reveal className="mx-auto flex max-w-[900px] flex-col items-center px-5 py-[clamp(44px,6vw,76px)] text-center">
          <h2 className="text-[clamp(30px,4vw,44px)]">Seen something you love?</h2>
          <p className="mt-3 max-w-[32em] text-muted">Message us on WhatsApp with the piece, colour and size. We'll reply with availability and delivery across the UAE.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="pill bg-[#1f9d55] text-white hover:bg-[#178246]">
                Order on WhatsApp
              </a>
            )}
            {s.instagram && (
              <a href={s.instagram} className="pill border border-line hover:border-terra">
                Follow on Instagram
              </a>
            )}
            {!wa && !s.instagram && <p className="rounded-lg border border-dashed border-line p-4 text-sm text-muted">Add your WhatsApp number and Instagram link in the dashboard (Site settings) to show the buttons here.</p>}
          </div>
        </Reveal>
      </section>
    </>
  )
}
