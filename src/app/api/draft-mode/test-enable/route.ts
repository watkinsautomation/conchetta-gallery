import { timingSafeEqual } from 'node:crypto'
import { draftMode } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'

// Test-only switch for the Playwright editability test. It works only when
// EDITABILITY_TEST_SECRET is set (local runs and CI) and never on a production deployment.
export async function GET(request: NextRequest) {
  const expected = process.env.EDITABILITY_TEST_SECRET
  const given = request.nextUrl.searchParams.get('secret') ?? ''
  if (!expected || process.env.VERCEL_ENV === 'production') {
    return new NextResponse('Not found', { status: 404 })
  }
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return new NextResponse('Not found', { status: 404 })
  }
  ;(await draftMode()).enable()
  const to = request.nextUrl.searchParams.get('to') ?? '/'
  return NextResponse.redirect(new URL(to.startsWith('/') ? to : '/', request.url))
}
