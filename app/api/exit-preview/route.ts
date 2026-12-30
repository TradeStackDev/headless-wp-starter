import { draftMode } from 'next/headers';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/** Disables Draft Mode and sends the visitor back to the page they were viewing. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  draftMode().disable();

  const { searchParams } = new URL(request.url);
  const requested = searchParams.get('redirect') ?? '/';
  // Only allow same-site relative redirects.
  const destination = requested.startsWith('/') && !requested.startsWith('//') ? requested : '/';

  return NextResponse.redirect(new URL(destination, request.url));
}
