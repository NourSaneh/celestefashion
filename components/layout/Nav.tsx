'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useEffect, useState} from 'react'

/** Inline links on tablet/desktop; a "Menu" button with a drop-down panel on phones. */
export default function Nav({items}: {items: {href: string; label: string}[]}) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  const isActive = (href: string) => !href.includes('#') && path.startsWith(href)

  return (
    <>
      <nav aria-label="Main" className="ml-auto hidden gap-x-6 text-[15px] md:flex">
        {items.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            aria-current={isActive(i.href) ? 'page' : undefined}
            className={`border-b-2 py-1.5 transition-colors hover:border-rose hover:text-rose-ink ${isActive(i.href) ? 'border-rose text-rose-ink' : 'border-transparent'}`}
          >
            {i.label}
          </Link>
        ))}
      </nav>

      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
        className="ml-auto flex min-h-11 items-center gap-2.5 rounded-full px-3 text-[15px] md:hidden"
      >
        <span className="relative block h-3 w-5" aria-hidden="true">
          <span
            className={`absolute left-0 h-[1.5px] w-5 bg-current transition-all duration-300 ${open ? 'top-1.5 rotate-45' : 'top-0'}`}
          />
          <span className={`absolute left-0 top-1.5 h-[1.5px] w-5 bg-current transition-opacity ${open ? 'opacity-0' : ''}`} />
          <span
            className={`absolute left-0 h-[1.5px] w-5 bg-current transition-all duration-300 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`}
          />
        </span>
        {open ? 'Close' : 'Menu'}
      </button>

      <div
        id="mobile-menu"
        className={`absolute inset-x-0 top-full border-b border-line bg-ivory shadow-[0_20px_30px_-20px_rgba(0,0,0,.25)] transition-[opacity,transform] duration-300 md:hidden ${open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'}`}
      >
        <nav aria-label="Main" className="flex flex-col px-5 pb-5 pt-1">
          {items.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(i.href) ? 'page' : undefined}
              className={`flex min-h-13 items-center justify-between border-b border-line/70 font-serif text-[21px] font-medium transition-colors hover:text-rose-ink ${isActive(i.href) ? 'text-rose-ink' : 'text-blue'}`}
            >
              {i.label}
              <span className="font-sans text-base text-muted" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </>
  )
}
