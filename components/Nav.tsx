'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'

export default function Nav({items}: {items: {href: string; label: string}[]}) {
  const path = usePathname()
  return (
    <nav aria-label="Main" className="ml-auto flex flex-wrap gap-x-6 gap-y-1 text-[15px]">
      {items.map((i) => {
        const active = !i.href.includes('#') && path.startsWith(i.href)
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? 'page' : undefined}
            className={`border-b-2 py-1.5 transition-colors hover:border-terra ${active ? 'border-terra' : 'border-transparent'}`}
          >
            {i.label}
          </Link>
        )
      })}
    </nav>
  )
}
