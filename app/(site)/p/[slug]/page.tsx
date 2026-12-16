import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import ProductCard from '@/components/catalog/ProductCard'
import ProductView from '@/components/catalog/ProductView'
import {getProduct, getProductSlugs, getSettings} from '@/lib/data'
import ProductJsonLd from '@/components/seo/ProductJsonLd'
import {imgLarge} from '@/lib/img'
import {SITE_URL} from '@/lib/site'

// Rebuilt at most once an hour from Sanity, or right away when you publish (webhook → /api/revalidate)
export const revalidate = 3600

export async function generateStaticParams() {
  return (await getProductSlugs()).map((slug) => ({slug}))
}

export async function generateMetadata({params}: {params: Promise<{slug: string}>}): Promise<Metadata> {
  const p = await getProduct((await params).slug)
  if (!p) return {}
  const first = p.colours[0]?.images[0]
  const img = first && imgLarge(first)
  return {
    title: p.name,
    description: p.description ?? `${p.name} from the ${p.collection.title} collection.`,
    openGraph: {images: img ? [img] : []},
  }
}

export default async function ProductPage({params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params
  const [p, s] = await Promise.all([getProduct(slug), getSettings()])
  if (!p) notFound()
  const more = p.related ?? []
  const url = `${SITE_URL}/p/${p.slug}`

  return (
    <>
      <ProductJsonLd p={p} url={url} currency={s.currency} />
      <p className="mx-auto max-w-[1240px] truncate px-5 pt-5 text-sm text-muted sm:pt-6">
        <Link href="/" className="text-blue underline decoration-blue/30 underline-offset-4 hover:decoration-blue">
          Home
        </Link>{' '}
        /{' '}
        <Link href={`/${p.collection.slug}`} className="text-blue underline decoration-blue/30 underline-offset-4 hover:decoration-blue">
          {p.collection.title}
        </Link>{' '}
        / {p.name}
      </p>
      <ProductView p={p} currency={s.currency} whatsapp={s.whatsapp} url={url} />
      {more.length > 0 && (
        <section className="border-t border-line bg-card">
          <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-x-6 gap-y-2 px-5 pt-10 sm:pt-14">
            <h2 className="text-[clamp(26px,3.2vw,40px)]">More from {p.collection.title}</h2>
            <Link
              href={`/${p.collection.slug}`}
              className="group inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-blue"
            >
              <span className="underline decoration-rose/40 decoration-2 underline-offset-[6px] group-hover:decoration-rose">
                View all {p.collection.title}
              </span>
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
          <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-3 gap-y-8 px-4 pb-16 pt-6 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))] sm:gap-x-[22px] sm:gap-y-10 sm:px-5 sm:pb-20 sm:pt-8">
            {more.map((x, i) => (
              <ProductCard key={x.slug} p={x} currency={s.currency} i={i} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
