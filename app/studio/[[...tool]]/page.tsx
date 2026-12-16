import {NextStudio} from 'next-sanity/studio'
import config from '../../../sanity.config'
import {isSanityConfigured} from '../../../sanity/env'

export const dynamic = 'force-static'
export {metadata, viewport} from 'next-sanity/studio'

export default function StudioPage() {
  if (!isSanityConfigured)
    return (
      <main style={{fontFamily: 'system-ui', maxWidth: 560, margin: '15vh auto', padding: 20, lineHeight: 1.6}}>
        <h1 style={{fontSize: 24}}>Dashboard not connected yet</h1>
        <p>
          Add <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> to <code>.env.local</code> (and to your hosting settings), then restart. Step 2 of
          the README shows where to find it.
        </p>
      </main>
    )
  return <NextStudio config={config} />
}
