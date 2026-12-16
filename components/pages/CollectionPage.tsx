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
      {/* phones and tablets: a compact header, so the pieces start near the top of the screen (computers use the side column below) */}
      <section className="board lg:hidden">
        <div className="mx-auto max-w-[1240px] px-5 py-[clamp(16px,3vw,40px)]">
          <Breadcrumbs title={c.title} />
          <div className="grid grid-cols-[clamp(72px,10vw,132px)_minmax(0,1fr)] items-center gap-[clamp(16px,3vw,36px)]">
            <Swatch c={c} size="lg" />
            <div>
              <h1 className="text-[clamp(28px,4vw,48px)] leading-[1.05]">{c.title}</h1>
              {c.description && <p className="mt-2 hidden max-w-[40em] text-muted sm:block">{c.description}</p>}
              <p className="mt-2 text-[13px] tracking-[.08em] text-muted">{products.length} PIECES</p>
            </div>
          </div>
          {others.length > 0 && (
            <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mt-5 [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              <span className="shrink-0 self-center whitespace-nowrap pr-1 text-[13px] tracking-[.08em] text-muted">ALSO SEE</span>
              {others.map((o) => (
                <Link
                  key={o.slug}
                  href={`/${o.slug}`}
                  className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-card py-1 pl-1 pr-3.5 text-[14px] transition-colors hover:border-rose"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgAt(o.swatch, 320)} alt="" loading="lazy" className="size-7 rounded-full object-cover" />
                  {o.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="pt-4 sm:pt-6 lg:pt-0">
        <ProductGrid
          products={products}
          currency={s.currency}
          facets={['for', 'type']}
          aside={
            <div className="mb-6">
              <Breadcrumbs title={c.title} />
              <div className="w-[120px]">
                <Swatch c={c} size="lg" />
              </div>
              <h1 className="mt-5 text-[clamp(32px,3vw,42px)] leading-[1.05]">{c.title}</h1>
              {c.description && <p className="mt-3 text-[15px] text-muted">{c.description}</p>}
              <p className="mt-3 text-[13px] tracking-[.08em] text-muted">{products.length} PIECES</p>
            </div>
          }
          asideEnd={
            others.length > 0 && (
              <nav aria-label="Other collections" className="mt-7 border-t border-line pt-7">
                <p className="mb-2 text-xs tracking-[.14em] text-muted">ALSO SEE</p>
                <ul className="flex flex-wrap gap-1.5">
                  {others.map((o) => (
                    <li key={o.slug}>
                      <Link
                        href={`/${o.slug}`}
                        className="flex items-center gap-2 rounded-full border border-line bg-card py-1 pl-1 pr-3 text-[14px] transition-colors hover:border-rose"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imgAt(o.swatch, 320)} alt="" loading="lazy" className="size-6 rounded-full object-cover" />
                        {o.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )
          }
        />
      </div>

      {next && next.slug !== c.slug && (
        <section className="board text-center">
          <div className="mx-auto max-w-[1240px] px-5 py-[clamp(44px,6vw,80px)]">
            <p className="mb-8 text-[13px] tracking-[.08em] text-muted">NEXT COLLECTION</p>
            <div className="mx-auto w-[min(240px,70%)]">
              <Swatch c={next} />
            </div>
          </div>
        </section>
      )}
    </>
  )
}
