import type {Metadata} from 'next'
import CollectionPage from '@/components/pages/CollectionPage'
import SectionPage from '@/components/pages/SectionPage'
import {SECTIONS, type Section} from '@/lib/catalog'
import {getCollection, getCollections} from '@/lib/data'
import {imgLarge} from '@/lib/img'

/*
 * One route, two kinds of page (both live at the top level of the site):
 *   /women  /men  /kids  /accessories  → SectionPage
 *   /carretto  /majolica  …            → CollectionPage (unknown slugs show the 404)
 */
// Rebuilt at most once an hour from Sanity, or right away when you publish (webhook → /api/revalidate)
export const revalidate = 3600

const asSection = (slug: string) => SECTIONS.find((s) => s.slug === slug)

export async function generateStaticParams() {
  return [...SECTIONS.map((s) => ({collection: s.slug})), ...(await getCollections()).map((c) => ({collection: c.slug}))]
}

export async function generateMetadata({params}: {params: Promise<{collection: string}>}): Promise<Metadata> {
  const {collection: slug} = await params
  const section = asSection(slug)
  if (section)
    return {
      title: section.label,
      description:
        section.slug === 'accessories'
          ? 'Celeste accessories: handmade jewellery, bucket hats, beach bags, pareos and beach towels.'
          : `Celeste ${section.label.toLowerCase()}: Italian resort wear across every collection.`,
    }
  const c = await getCollection(slug)
  return c ? {title: c.title, description: c.description, openGraph: {images: [imgLarge(c.swatch)].filter(Boolean)}} : {}
}

export default async function Page({params}: {params: Promise<{collection: string}>}) {
  const {collection: slug} = await params
  return asSection(slug) ? <SectionPage section={slug as Section} /> : <CollectionPage slug={slug} />
}
