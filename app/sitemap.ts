import type {MetadataRoute} from 'next'
import {SECTIONS} from '@/lib/catalog'
import {getCollections, getProductSlugs} from '@/lib/data'
import {SITE_URL} from '@/lib/site'

/** /sitemap.xml: every page, so search engines find all products (list pages load their cards as you scroll). */
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [collections, products] = await Promise.all([getCollections(), getProductSlugs()])
  const page = (path: string, priority: number) => ({url: `${SITE_URL}${path}`, changeFrequency: 'weekly' as const, priority})
  return [
    page('/', 1),
    ...SECTIONS.map((s) => page(`/${s.slug}`, 0.9)),
    ...collections.map((c) => page(`/${c.slug}`, 0.8)),
    ...products.map((slug) => page(`/p/${slug}`, 0.6)),
  ]
}
