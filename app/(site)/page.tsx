import CollectionsBoard from '@/components/home/CollectionsBoard'
import Faq from '@/components/home/Faq'
import Hero from '@/components/home/Hero'
import {HERO_LOOKS} from '@/components/home/heroLooks'
import NewThisWeek from '@/components/home/NewThisWeek'
import OrderBand from '@/components/home/OrderBand'
import ShopSections from '@/components/home/ShopSections'
import Story from '@/components/home/Story'
import Intro from '@/components/intro/Intro'
import {SECTIONS} from '@/lib/catalog'
import {getCollections, getFeatured, getProductSlugs, getSectionCounts, getSettings} from '@/lib/data'

// Rebuilt at most once an hour from Sanity, or right away when you publish (webhook → /api/revalidate)
export const revalidate = 3600

/** The homepage, top to bottom. To add, remove or reorder a section, edit the list below. */
export default async function Home() {
  const [s, collections, featured, counts, slugs] = await Promise.all([
    getSettings(),
    getCollections(),
    getFeatured(),
    getSectionCounts(),
    getProductSlugs(),
  ])
  return (
    <>
      <Intro tagline={s.tagline} />
      <Hero
        title={s.heroTitle}
        text={s.heroText}
        slides={HERO_LOOKS.map((l) => ({...l, href: slugs.includes(l.slug) ? `/p/${l.slug}` : undefined}))}
      />
      <ShopSections panels={SECTIONS.map(({slug, label}) => ({slug, label, photo: s.windows[slug], count: counts[slug]}))} />
      <CollectionsBoard collections={collections} />
      <NewThisWeek products={featured} currency={s.currency} />
      <Story title={s.storyTitle} text={s.storyText} />
      <Faq items={s.faq ?? []} />
      <OrderBand settings={s} />
    </>
  )
}
