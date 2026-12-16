import Link from 'next/link'
import {BRAND, NAV_LINKS} from '@/lib/site'
import Nav from './Nav'

/** Sticky header: logo and menu (links on tablet and desktop, a Menu button on phones). */
export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-ivory/90 backdrop-blur">
      <div className="relative mx-auto flex max-w-[1240px] items-center gap-5 px-5 py-2 md:py-3">
        <Link href="/" className="font-serif text-[22px] font-semibold tracking-[.14em] text-blue md:text-[26px]">
          {BRAND}
        </Link>
        <Nav items={NAV_LINKS} />
      </div>
    </header>
  )
}
