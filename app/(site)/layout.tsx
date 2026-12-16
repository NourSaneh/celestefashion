import Link from 'next/link'
import {preconnect} from 'react-dom'
import Nav from '@/components/Nav'
import {getSettings} from '@/lib/data'

export default async function SiteLayout({children}: {children: React.ReactNode}) {
  preconnect('https://cdn.sanity.io') // start the connection to the photo CDN early
  const settings = await getSettings()
  const msgs = settings.announcements
  return (
    <>
      {msgs.length > 0 && (
        <div className="overflow-hidden whitespace-nowrap bg-navy text-[13px] tracking-[.06em] text-[#e9f1f6]" aria-label="Announcements">
          <div className="inline-flex animate-marquee gap-12 py-2.5">
            {[...msgs, ...msgs, ...msgs, ...msgs].map((m, i) => (
              <span key={i} className="after:ml-12 after:text-lemon after:content-['✦']">
                {m}
              </span>
            ))}
          </div>
        </div>
      )}
      <header className="sticky top-0 z-10 border-b border-line bg-ivory/90 backdrop-blur">
        <div className="relative mx-auto flex max-w-[1240px] items-center gap-5 px-5 py-2 md:py-3">
          <Link href="/" className="font-serif text-[22px] font-semibold tracking-[.14em] text-blue md:text-[26px]">
            CELESTE
          </Link>
          <Nav items={[{href: '/women', label: 'Women'}, {href: '/men', label: 'Men'}, {href: '/kids', label: 'Kids'}, {href: '/accessories', label: 'Accessories'}, {href: '/#collections', label: 'Collections'}, {href: '/#story', label: 'Our story'}]} />
        </div>
      </header>
      <main>{children}</main>
      <footer id="contact" className="bg-navy text-sm text-[#cfe0ea]">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start gap-x-8 gap-y-3 px-5 py-9 sm:flex-row sm:flex-wrap sm:items-center sm:py-8">
          <span className="font-serif text-2xl font-semibold tracking-[.14em] text-ivory">CELESTE</span>
          {settings.footerNote && <span>{settings.footerNote}</span>}
          <span className="flex gap-4">
            {settings.instagram && (
              <a href={settings.instagram} className="underline-offset-4 hover:underline">
                Instagram
              </a>
            )}
            {settings.tiktok && (
              <a href={settings.tiktok} className="underline-offset-4 hover:underline">
                TikTok
              </a>
            )}
          </span>
          {/* plain link so the page reloads and the intro plays again */}
          <a href="/?intro=1" className="pill mt-2 min-h-11 border border-white/40 text-sm tracking-normal text-ivory hover:border-terra hover:bg-terra sm:ml-auto sm:mt-0">
            Replay the window intro
          </a>
        </div>
      </footer>
    </>
  )
}
