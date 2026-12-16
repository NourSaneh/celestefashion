import type {Metadata} from 'next'
import {SITE_URL} from '@/lib/site'
// Self-hosted fonts (no request to Google at runtime). Cinzel: Roman capitals like the logo's CELESTE.
import '@fontsource/cinzel/500.css'
import '@fontsource/cinzel/600.css'
import '@fontsource/jost/400.css'
import '@fontsource/jost/500.css'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {default: 'Celeste · Italian resort wear', template: '%s · Celeste'},
  description: 'Italian resort wear in the UAE: Sicilian prints, white lace and majolica summer pieces.',
}

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
