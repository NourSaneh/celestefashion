import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import ProductGrid from '@/components/ProductGrid'
import ShutterWindow from '@/components/ShutterWindow'
import {getCollection, getCollections, getSettings} from '@/lib/data'

export const revalidate = 60

export async function generateStaticParams() {
  return (await getCollections()).map((c) => ({collection: c.slug}))
}

export async function generateMetadata({params}: {params: Promise<{collection: string}>}): Promise<Metadata> {
  const c = await getCollection((await params).collection)
  return c ? {title: c.title, description: c.description, openGraph: {images: c.window.large ? [c.window.large] : []}} : {}
}

export default async function CollectionPage({params}: {params: Promise<{collection: string}>}) {
  const {collection} = await params
  const [c, all, s] = await Promise.all([getCollection(collection), getCollections(), getSettings()])
  if (!c) notFound()
  const others = all.filter((x) => x.slug !== c.slug)
  const next = all[(all.findIndex((x) => x.slug === c.slug) + 1) % all.length]
  const products = c.products ?? []

  return (
    <>
      <section className="chead mx-auto grid max-w-[1240px] items-center gap-[clamp(28px,5vw,72px)] px-5 py-[clamp(30px,5vw,70px)] md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
        <div className="pointer-events-none">
          <ShutterWindow href={`/${c.slug}`} img={c.window} label={c.title} delay={0.25} />
        </div>
        <div>
          <p className="mb-4 text-sm text-muted">
            <Link href="/" className="text-blue">
              Home
            </Link>{' '}
            / {c.title}
          </p>
          <h1 className="text-[clamp(48px,7vw,92px)]">{c.title}</h1>
          {c.subtitle && <p className="mb-4 mt-2 font-serif text-[clamp(22px,2.4vw,28px)] italic text-terra">{c.subtitle}</p>}
          {c.description && <p className="max-w-[30em] text-lg text-muted">{c.description}</p>}
          <p className="mt-5 text-[13px] tracking-[.08em] text-muted">{products.length} PIECES</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {others.map((o) => (
              <Link key={o.slug} href={`/${o.slug}`} className="flex items-center gap-3 rounded-full border border-line bg-card py-1.5 pl-1.5 pr-5 text-[15px] transition-colors hover:border-terra">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={o.window.src} alt="" className="h-12 w-[38px] rounded-[19px_19px_4px_4px] object-cover" style={{objectPosition: o.window.pos}} />
                {o.title}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ProductGrid products={products} currency={s.currency} />

      {next && next.slug !== c.slug && (
        <section className="border-t border-line bg-card text-center">
          <div className="mx-auto max-w-[1240px] px-5 py-[clamp(44px,6vw,80px)] [&_.csill]:w-[min(300px,100%-26px)] [&_.cwin]:w-[min(260px,100%-70px)]">
            <p className="mb-7 text-[13px] tracking-[.08em] text-muted">NEXT WINDOW</p>
            <ShutterWindow href={`/${next.slug}`} img={next.window} label={next.title} delay={0.2}>
              <h3 className="mt-5 text-3xl">{next.title}</h3>
              <span className="mt-2 inline-block font-medium text-terra">Open the next window →</span>
            </ShutterWindow>
          </div>
        </section>
      )}
    </>
  )
}
