'use client'
import Link from 'next/link'
import {useEffect} from 'react'

/**
 * Shown inside the normal header and footer when a page fails to load (for example if the dashboard
 * is briefly unreachable while a page is being rebuilt). "Try again" re-renders just this part.
 */
export default function PageError({error, retry}: {error: unknown; retry: () => void}) {
  useEffect(() => {
    console.error(error) // shows in Vercel → Logs, with the same digest as the server log
  }, [error])
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-[640px] flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="text-[clamp(26px,4vw,40px)]">Something went wrong</h1>
      <p className="mt-3 text-muted">This page didn&apos;t load properly. It&apos;s usually temporary: please try again.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        <button type="button" onClick={retry} className="pill bg-blue text-ivory hover:bg-rose-ink">
          Try again
        </button>
        <Link href="/" className="pill border border-line bg-card hover:border-rose">
          Home
        </Link>
      </div>
    </section>
  )
}
