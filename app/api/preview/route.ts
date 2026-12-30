import { draftMode } from 'next/headers';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let index = 0; index < a.length; index += 1) {
    mismatch |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return mismatch === 0;
}

/**
 * Enables Next.js Draft Mode and redirects to the matching frontend route.
 *
 * Usage:
 *   /api/preview?secret=<WORDPRESS_PREVIEW_SECRET>&slug=<slug>&type=post
 *   /api/preview?secret=<WORDPRESS_PREVIEW_SECRET>&slug=<slug>&type=page
 *
 * The WordPress preview link filter in `wp-plugin/headless-preview-link.php`
 * generates these URLs automatically from the post editor's "Preview" button.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get('secret') ?? '';
  const slug = (searchParams.get('slug') ?? '').trim().replace(/^\/+|\/+$/g, '');
  const type = searchParams.get('type') === 'page' ? 'page' : 'post';

  const expectedSecret = process.env.WORDPRESS_PREVIEW_SECRET;
  if (!expectedSecret) {
    return NextResponse.json(
      { error: 'WORDPRESS_PREVIEW_SECRET is not configured on the server.' },
      { status: 500 },
    );
  }

  if (!safeEqual(secret, expectedSecret)) {
    return new NextResponse('Invalid preview token', { status: 401 });
  }

  if (!slug) {
    return new NextResponse('Missing slug parameter', { status: 400 });
  }

  draftMode().enable();

  const destination = type === 'page' ? `/${slug}` : `/blog/${slug}`;
  return NextResponse.redirect(new URL(destination, request.url));
}
