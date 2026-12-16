'use client'

/**
 * Last-resort error page, used only if the site's outer layout itself fails.
 * It replaces the whole document, so it carries its own minimal styling.
 */
export default function GlobalError({error, retry}: {error: unknown; retry: () => void}) {
  console.error(error)
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#fdf5e3',
          color: '#043869',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
        }}
      >
        <title>Celeste</title>
        <main style={{padding: 24}}>
          <p style={{letterSpacing: '.2em', fontSize: 14}}>CELESTE</p>
          <h1 style={{fontSize: 28, margin: '12px 0'}}>Something went wrong</h1>
          <p style={{color: '#5d625e'}}>Please try again in a moment.</p>
          <button
            type="button"
            onClick={retry}
            style={{marginTop: 20, padding: '12px 24px', borderRadius: 999, border: 0, background: '#043869', color: '#fdf5e3', fontSize: 15, cursor: 'pointer'}}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
