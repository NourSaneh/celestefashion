import {SECTIONS} from './catalog'

/** Site-wide constants that aren't edited in the dashboard. */
export const BRAND = 'CELESTE'

/** Header menu: one link per section, then the homepage anchors. */
export const NAV_LINKS: {href: string; label: string}[] = [
  ...SECTIONS.map((s) => ({href: `/${s.slug}`, label: s.label})),
  {href: '/#collections', label: 'Collections'},
  {href: '/#story', label: 'Our story'},
]

/** Pre-filled WhatsApp messages. */
export const WHATSAPP_GREETING = "Hi Celeste! I'd like to know more about your collection."
