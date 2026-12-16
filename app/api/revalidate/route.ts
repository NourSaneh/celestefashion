import {revalidatePath, revalidateTag} from 'next/cache'
import {NextResponse, type NextRequest} from 'next/server'

/**
 * Sanity webhook target: refreshes the site right after you publish.
 * Set it up in sanity.io/manage → API → Webhooks with URL
 *   https://YOUR-SITE/api/revalidate?secret=YOUR_SANITY_REVALIDATE_SECRET
 * (Without the webhook, changes still appear on their own within an hour.)
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret || req.nextUrl.searchParams.get('secret') !== secret) {
    // shows in Vercel → Logs, to tell "webhook not set up" apart from "wrong password"
    console.warn(secret ? '[revalidate] refused: wrong secret' : '[revalidate] refused: SANITY_REVALIDATE_SECRET is not set')
    return NextResponse.json({ok: false, message: 'Invalid secret'}, {status: 401})
  }
  // drop the cached Sanity results (the next visit to each page fetches fresh data), then the pages built from them
  revalidateTag('sanity', {expire: 0})
  revalidatePath('/', 'layout')
  console.log('[revalidate] site refreshed after a dashboard change')
  return NextResponse.json({ok: true, revalidated: true, at: Date.now()})
}
