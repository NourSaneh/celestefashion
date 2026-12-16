import Link from 'next/link'
import {notFound} from 'next/navigation'
import ProductGrid from '@/components/catalog/ProductGrid'
import Swatch from '@/components/catalog/Swatch'
import {getCollection, getCollections, getSettings} from '@/lib/data'
import {imgAt} from '@/lib/img'
import Breadcrumbs from './Breadcrumbs'

/** /carretto, /majolica …: the swatch, the collection's story, links to the others, the grid, then the next collection. */
export default async function CollectionPage({slug}: {slug: string}) {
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
            <Breadcrumbs title={c.title} />
            <h1 className="text-[clamp(48px,7vw,92px)]">{c.title}</h1>
            {c.subtitle && <p className="mb-4 mt-2 font-serif text-[clamp(22px,2.4vw,28px)] italic text-terra-ink">{c.subtitle}</p>}
            {c.description && <p className="max-w-[30em] text-lg text-muted">{c.description}</p>}
            <p className="mt-5 text-[13px] tracking-[.08em] text-muted">{products.length} PIECES</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              {others.map((o) => (
                <Link
                  key={o.slug}
                  href={`/${o.slug}`}
                  className="flex items-center gap-2.5 rounded-full border border-line bg-card py-1.5 pl-1.5 pr-4 text-[15px] transition-colors hover:border-terra"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgAt(o.swatch, 320)} alt="" loading="lazy" className="size-8 rounded-full object-cover" />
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
