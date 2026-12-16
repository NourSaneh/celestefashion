import {revalidatePath} from 'next/cache'
import {NextResponse, type NextRequest} from 'next/server'

/**
 * Sanity webhook target: refreshes the whole site right after you publish.
 * Set it up in sanity.io/manage → API → Webhooks with URL
 *   https://YOUR-SITE/api/revalidate?secret=YOUR_SANITY_REVALIDATE_SECRET
 * (Without the webhook the site still refreshes on its own within a minute.)
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret || req.nextUrl.searchParams.get('secret') !== secret) {
    return NextResponse.json({ok: false, message: 'Invalid secret'}, {status: 401})
  }
  revalidatePath('/', 'layout')
  return NextResponse.json({ok: true, revalidated: true, at: Date.now()})
}
