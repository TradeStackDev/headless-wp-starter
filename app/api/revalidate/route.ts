import { revalidatePath } from 'next/cache';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface RevalidatePayload {
  secret?: string;
  slug?: string;
  post_type?: string;
  type?: string;
  action?: string;
  post?: {
    post_name?: string;
    post_type?: string;
    post_status?: string;
  };
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let index = 0; index < a.length; index += 1) {
    mismatch |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return mismatch === 0;
}

function normalizeSlug(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const slug = value.trim().replace(/^\/+|\/+$/g, '');
  return slug.length > 0 ? slug : null;
}

/**
 * ISR webhook endpoint.
 *
 * Configure WordPress (WP Webhooks, WP Webhooks Pro, or a custom hook) to POST to
 * `/api/revalidate` when a post or page is published, updated, or deleted.
 *
 * Accepted secret locations:
 *  - `x-webhook-secret` header
 *  - `?secret=` query parameter
 *  - `secret` field in the JSON body
 *
 * Accepted slug fields: WPGraphQL-style `slug`, flat `post.post_name`, or `?slug=`.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const configuredSecret = process.env.REVALIDATION_SECRET;
  if (!configuredSecret) {
    return NextResponse.json(
      { revalidated: false, error: 'REVALIDATION_SECRET is not configured on the server.' },
      { status: 500 },
    );
  }

  let body: RevalidatePayload = {};
  try {
    const raw = await request.text();
    if (raw.length > 0) body = JSON.parse(raw) as RevalidatePayload;
  } catch {
    return NextResponse.json({ revalidated: false, error: 'Invalid JSON body.' }, { status: 400 });
  }

  const { searchParams } = new URL(request.url);
  const providedSecret =
    request.headers.get('x-webhook-secret') ??
    searchParams.get('secret') ??
    body.secret ??
    '';

  if (!safeEqual(String(providedSecret), configuredSecret)) {
    return NextResponse.json({ revalidated: false, error: 'Invalid secret.' }, { status: 401 });
  }

  const slug =
    normalizeSlug(body.slug) ??
    normalizeSlug(body.post?.post_name) ??
    normalizeSlug(searchParams.get('slug'));
  const contentType =
    body.post_type ?? body.post?.post_type ?? body.type ?? searchParams.get('type') ?? 'post';
  const isPost = contentType === 'post' || contentType === 'posts';
  const isPage = contentType === 'page' || contentType === 'pages';

  const revalidated: string[] = [];
  const revalidate = (path: string) => {
    revalidatePath(path);
    revalidated.push(path);
  };

  revalidate('/');

  if (!slug) {
    // Unknown target: refresh every cached route (layout-level invalidation).
    revalidatePath('/', 'layout');
    revalidated.push('/(layout)');
    return NextResponse.json({ revalidated: true, paths: revalidated, now: Date.now() });
  }

  if (isPost) {
    revalidate('/blog');
    revalidate(`/blog/${slug}`);
  } else if (isPage) {
    revalidate(`/${slug}`);
    // The WordPress front page is rendered at "/" and refreshed above.
  } else {
    // Custom post types may be surfaced under either URL shape.
    revalidate(`/${slug}`);
    revalidate(`/blog/${slug}`);
  }

  return NextResponse.json({
    revalidated: true,
    slug,
    type: contentType,
    action: body.action ?? null,
    paths: revalidated,
    now: Date.now(),
  });
}

/** Convenience GET endpoint for simple webhook services. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  return POST(request);
}
