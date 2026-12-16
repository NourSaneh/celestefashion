import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="board flex min-h-[100svh] flex-col items-center justify-center px-6 text-center">
      <Link href="/" aria-label="Celeste home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.webp" alt="Celeste Fashion Italy" width={623} height={560} className="h-auto w-[min(300px,70vw)]" />
      </Link>
      <h1 className="mt-8 text-[clamp(40px,8vw,72px)]">This window is shut</h1>
      <p className="mt-3 max-w-[26em] text-muted">The page you were looking for has moved or doesn’t exist. Try one of these instead:</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        {[
          ['/', 'Home'],
          ['/women', 'Women'],
          ['/men', 'Men'],
          ['/kids', 'Kids'],
          ['/accessories', 'Accessories'],
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className={`pill ${href === '/' ? 'bg-blue text-ivory hover:bg-terra' : 'border border-line bg-card hover:border-terra'}`}
          >
            {label}
          </Link>
        ))}
      </div>
    </main>
  )
}
