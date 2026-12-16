import {SECTIONS} from './catalog'

/** Site-wide constants that aren't edited in the dashboard. */
export const BRAND = 'CELESTE'

/** The site's public address (set NEXT_PUBLIC_SITE_URL when you move to your own domain). Used for the sitemap and share links. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://celestefashion.vercel.app').replace(/\/$/, '')

/** Header menu: one link per section, then the homepage anchors. */
export const NAV_LINKS: {href: string; label: string}[] = [
  ...SECTIONS.map((s) => ({href: `/${s.slug}`, label: s.label})),
  {href: '/#collections', label: 'Collections'},
  {href: '/#story', label: 'Our story'},
]

/** Pre-filled WhatsApp messages. */
export const WHATSAPP_GREETING = "Hi Celeste! I'd like to know more about your collection."
