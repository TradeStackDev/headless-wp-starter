/**
 * High-level WordPress data helpers used by App Router pages.
 *
 * Each helper prefers the structured Gutenberg `blocks` field and transparently
 * falls back to the rendered `content` HTML when the Blocks extension is absent.
 */
import { wpQuery, WordPressGraphQLError } from './graphql/client';
import {
  GET_FRONT_PAGE,
  GET_FRONT_PAGE_CONTENT,
  GET_LATEST_POSTS,
  GET_PAGE_BY_URI,
  GET_PAGE_CONTENT_BY_URI,
  GET_PAGE_PREVIEW_BY_SLUG,
  GET_PAGE_PREVIEW_CONTENT_BY_SLUG,
  GET_PAGE_SLUGS,
  GET_POSTS,
  GET_POST_BY_SLUG,
  GET_POST_CONTENT_BY_SLUG,
  GET_POST_PREVIEW_BY_SLUG,
  GET_POST_PREVIEW_CONTENT_BY_SLUG,
  GET_POST_SLUGS,
} from './graphql/queries';
import type { Page, Post, PostConnection } from '@/types/wordpress';

const MAX_PAGES = 10;

export function getSiteUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');
  return url.replace(/\/$/, '');
}

export function getSiteName(): string {
  return process.env.NEXT_PUBLIC_SITE_NAME ?? 'Headless WP Starter';
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${getSiteUrl()}${path.startsWith('/') ? path : `/${path}`}`;
}

export function normalizeUri(uri: string): string {
  if (!uri || uri === '/') return '/';
  return `/${uri.replace(/^\/+|\/+$/g, '')}/`;
}

/** Strip HTML tags and decode the most common entities from WordPress excerpts. */
export function cleanExcerpt(html: string | null | undefined, maxLength = 180): string {
  if (!html) return '';
  const text = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&hellip;/g, '…')
    .replace(/&#8230;/g, '…')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\[&hellip;\]|\[…\]/g, '…')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
}

export function decodeHtml(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .replace(/&#8217;/g, '’')
    .replace(/&#8216;/g, '‘')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&#038;|&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

export function formatDate(date: string | null | undefined): string {
  if (!date) return '';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

/* -------------------------------------------------------------------------- */
/* Posts                                                                      */
/* -------------------------------------------------------------------------- */

export async function getAllPosts(first = 12, after?: string | null): Promise<PostConnection> {
  const data = await wpQuery<{ posts: PostConnection }>(GET_POSTS, {
    first: Math.min(Math.max(first, 1), 100),
    after: after ?? null,
  });
  return data.posts;
}

export async function getLatestPosts(first = 3): Promise<Post[]> {
  const data = await wpQuery<{ posts: { nodes: Post[] } }>(GET_LATEST_POSTS, {
    first: Math.min(Math.max(first, 1), 20),
  });
  return data.posts.nodes;
}

interface PostSlugQueryResult {
  posts: {
    nodes: Array<{ slug: string; modified?: string }>;
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
  };
}

export async function getAllPostSlugs(): Promise<Array<{ slug: string; modified?: string }>> {
  const results: Array<{ slug: string; modified?: string }> = [];
  let after: string | null = null;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const data: PostSlugQueryResult = await wpQuery<PostSlugQueryResult>(GET_POST_SLUGS, {
      first: 100,
      after,
    });
    results.push(...data.posts.nodes);
    const { hasNextPage, endCursor } = data.posts.pageInfo;
    if (!hasNextPage || !endCursor) break;
    after = endCursor;
  }

  return results;
}

/** Fetch a post by slug. Falls back to rendered HTML if Gutenberg blocks are unavailable. */
export async function getPostBySlug(slug: string, preview = false): Promise<Post | null> {
  const variables = { slug };

  if (preview) {
    try {
      const data = await wpQuery<{ post: Post | null }>(GET_POST_PREVIEW_BY_SLUG, { slug }, { preview: true });
      if (data.post) return data.post;
    } catch (error) {
      if (!(error instanceof WordPressGraphQLError)) throw error;
    }
    const fallback = await wpQuery<{ post: Post | null }>(
      GET_POST_PREVIEW_CONTENT_BY_SLUG,
      { slug },
      { preview: true },
    );
    return fallback.post;
  }

  try {
    const data = await wpQuery<{ postBy: Post | null }>(GET_POST_BY_SLUG, variables, {
      tags: ['posts', `post-${slug}`],
    });
    if (data.postBy) return data.postBy;
  } catch (error) {
    if (!(error instanceof WordPressGraphQLError)) throw error;
  }

  const fallback = await wpQuery<{ postBy: Post | null }>(GET_POST_CONTENT_BY_SLUG, variables, {
    tags: ['posts', `post-${slug}`],
  });
  return fallback.postBy;
}

/* -------------------------------------------------------------------------- */
/* Pages                                                                      */
/* -------------------------------------------------------------------------- */

export async function getAllPageSlugs(): Promise<Array<{ slug: string; uri?: string }>> {
  const data = await wpQuery<{
    pages: { nodes: Array<{ id: string; slug: string; uri?: string }> };
  }>(GET_PAGE_SLUGS, { first: 100 });
  return data.pages.nodes.map(({ slug, uri }) => ({ slug, uri }));
}

export interface PageFetchOptions {
  preview?: boolean;
  /** Slug is required for preview lookups (draft pages have no public URI yet). */
  slug?: string;
}

/**
 * Fetch a page by URI (e.g. "/about/").
 * Automatically retries without the Blocks extension when needed.
 */
export async function getPageByUri(uri: string, options: PageFetchOptions = {}): Promise<Page | null> {
  const normalized = normalizeUri(uri);
  const { preview = false, slug } = options;

  if (preview) {
    const previewSlug = slug ?? normalized.replace(/^\/|\/$/g, '');
    try {
      const data = await wpQuery<{ page: Page | null }>(
        GET_PAGE_PREVIEW_BY_SLUG,
        { slug: previewSlug },
        { preview: true },
      );
      if (data.page) return data.page;
    } catch (error) {
      if (!(error instanceof WordPressGraphQLError)) throw error;
    }
    const fallback = await wpQuery<{ page: Page | null }>(
      GET_PAGE_PREVIEW_CONTENT_BY_SLUG,
      { slug: previewSlug },
      { preview: true },
    );
    return fallback.page;
  }

  try {
    const data = await wpQuery<{ page: Page | null }>(
      GET_PAGE_BY_URI,
      { uri: normalized },
      { tags: ['pages', `page-${normalized}`] },
    );
    if (data.page) return data.page;
  } catch (error) {
    if (!(error instanceof WordPressGraphQLError)) throw error;
  }

  const fallback = await wpQuery<{ page: Page | null }>(
    GET_PAGE_CONTENT_BY_URI,
    { uri: normalized },
    { tags: ['pages', `page-${normalized}`] },
  );
  return fallback.page;
}

/**
 * Fetch the WordPress static front page. Returns null when the site is configured
 * to show the latest posts on the homepage — callers fall back to the blog hero.
 */
export async function getFrontPage(): Promise<Page | null> {
  try {
    const data = await wpQuery<{ page: Page | null }>(
      GET_FRONT_PAGE,
      { uri: '/' },
      { tags: ['pages', 'front-page'] },
    );
    if (data.page) return data.page;
  } catch (error) {
    if (!(error instanceof WordPressGraphQLError)) throw error;
  }

  try {
    const fallback = await wpQuery<{ page: Page | null }>(
      GET_FRONT_PAGE_CONTENT,
      { uri: '/' },
      { tags: ['pages', 'front-page'] },
    );
    return fallback.page;
  } catch (error) {
    if (!(error instanceof WordPressGraphQLError)) throw error;
    return null;
  }
}
