import type {MetadataRoute} from 'next'
import {SITE_URL} from '@/lib/site'

/** /robots.txt: everything is public except the dashboard and the webhook. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {userAgent: '*', allow: '/', disallow: ['/studio', '/api/']},
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
