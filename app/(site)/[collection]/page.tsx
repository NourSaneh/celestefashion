import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import ProductGrid from '@/components/ProductGrid'
import Pic from '@/components/Pic'
import Swatch from '@/components/Swatch'
import {getAudienceProducts, getCollection, getCollections, getSettings} from '@/lib/data'
import {ACCESSORY_TYPES, AUDIENCES, type Audience} from '@/lib/types'

/* One route serves both kinds of page:
 *   /women  /men  /kids        → clothing for that audience, across collections
 *   /accessories               → jewellery, bags, hats, scarves, pareos, beach towels
 *   /carretto  /majolica  …    → one collection
 */
export const revalidate = 60

const audience = (slug: string) => AUDIENCES.find((a) => a.slug === slug)

export async function generateStaticParams() {
  return [...AUDIENCES.map((a) => ({collection: a.slug})), ...(await getCollections()).map((c) => ({collection: c.slug}))]
}

export async function generateMetadata({params}: {params: Promise<{collection: string}>}): Promise<Metadata> {
  const {collection: slug} = await params
  const a = audience(slug)
  if (a) return {title: a.label, description: a.slug === 'accessories' ? 'Celeste accessories: handmade jewellery, bucket hats, beach bags, pareos and beach towels.' : `Celeste ${a.label.toLowerCase()}: Italian resort wear across every collection.`}
  const c = await getCollection(slug)
  return c ? {title: c.title, description: c.description, openGraph: {images: c.swatch.large ? [c.swatch.large] : []}} : {}
}

export default async function Page({params}: {params: Promise<{collection: string}>}) {
  const {collection: slug} = await params
  return audience(slug) ? <AudiencePage a={slug as Audience} /> : <CollectionPage slug={slug} />
}

const crumbs = (title: string) => (
  <p className="mb-4 text-sm text-muted">
    <Link href="/" className="text-blue">
      Home
    </Link>{' '}
    / {title}
  </p>
)

async function AudiencePage({a}: {a: Audience}) {
  const [all, s] = await Promise.all([getAudienceProducts(a), getSettings()])
  // accessories read best grouped by kind: jewellery, hats, bags, scarves, pareos, towels
  const products = a === 'accessories' ? [...all].sort((x, y) => ACCESSORY_TYPES.indexOf(x.type ?? '') - ACCESSORY_TYPES.indexOf(y.type ?? '')) : all
  const meta = audience(a)!
  const win = s.windows[a]
  return (
    <>
      <section className="mx-auto grid max-w-[1240px] items-center gap-[clamp(24px,5vw,72px)] px-5 pb-8 pt-7 md:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] md:py-[clamp(30px,5vw,70px)]">
        <div className="relative mx-auto aspect-[4/5] w-[min(100%,300px)] overflow-hidden md:w-full md:max-w-[440px] rounded-[999px_999px_6px_6px] bg-[#eef0f2] shadow-[0_30px_50px_-30px_rgba(7,85,138,.55)]">
          <Pic img={win.image} alt={`Celeste ${meta.label.toLowerCase()}`} sizes="(max-width: 768px) 90vw, 440px" priority pos={a === 'accessories' ? '50% 30%' : '50% 10%'} className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <div>
          {crumbs(meta.label)}
          <h1 className="text-[clamp(52px,8vw,100px)]">{meta.label}</h1>
          {win.text && <p className="mb-4 mt-2 font-serif text-[clamp(22px,2.4vw,28px)] italic text-terra">{win.text}</p>}
          <p className="mt-5 text-[13px] tracking-[.08em] text-muted">{products.length} PIECES</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {AUDIENCES.filter((x) => x.slug !== a).map((o) => (
              <Link key={o.slug} href={`/${o.slug}`} className="pill min-h-11 border border-line bg-card px-5 tracking-normal hover:border-terra">
                {o.label} →
              </Link>
            ))}
          </div>
        </div>
      </section>
      <ProductGrid products={products} currency={s.currency} facets={a === 'kids' ? ['kids', 'collection', 'type'] : a === 'accessories' ? ['type', 'for', 'collection'] : ['collection', 'type']} />
    </>
  )
}

async function CollectionPage({slug}: {slug: string}) {
  const [c, all, s] = await Promise.all([getCollection(slug), getCollections(), getSettings()])
  if (!c) notFound()
  const others = all.filter((x) => x.slug !== c.slug)
  const idx = all.findIndex((x) => x.slug === c.slug)
  const next = all[(idx + 1) % all.length]
  const products = c.products ?? []

  return (
    <>
      <section className="board">
        <div className="mx-auto grid max-w-[1240px] items-center gap-[clamp(28px,5vw,72px)] px-5 py-[clamp(36px,5vw,76px)] md:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)]">
          <div className="mx-auto w-[min(360px,72%)]">
            <Swatch c={c} i={idx} size="lg" />
          </div>
          <div>
            {crumbs(c.title)}
            <h1 className="text-[clamp(48px,7vw,92px)]">{c.title}</h1>
            {c.subtitle && <p className="mb-4 mt-2 font-serif text-[clamp(22px,2.4vw,28px)] italic text-terra">{c.subtitle}</p>}
            {c.description && <p className="max-w-[30em] text-lg text-muted">{c.description}</p>}
            <p className="mt-5 text-[13px] tracking-[.08em] text-muted">{products.length} PIECES</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              {others.map((o) => (
                <Link key={o.slug} href={`/${o.slug}`} className="flex items-center gap-2.5 rounded-full border border-line bg-card py-1.5 pl-1.5 pr-4 text-[15px] transition-colors hover:border-terra">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={o.swatch.src} alt="" className="size-8 rounded-full object-cover" />
                  {o.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="pt-8">
        <ProductGrid products={products} currency={s.currency} facets={['for', 'type']} />
      </div>

      {next && next.slug !== c.slug && (
        <section className="board text-center">
          <div className="mx-auto max-w-[1240px] px-5 py-[clamp(44px,6vw,80px)]">
            <p className="mb-8 text-[13px] tracking-[.08em] text-muted">NEXT COLLECTION</p>
            <div className="mx-auto w-[min(240px,70%)]">
              <Swatch c={next} i={idx + 1} />
            </div>
          </div>
        </section>
      )}
    </>
  )
}
