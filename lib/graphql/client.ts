/**
 * Minimal, dependency-free GraphQL client for WPGraphQL.
 *
 * Uses the native fetch cache so Next.js can statically render pages and
 * incrementally revalidate them (ISR). Preview requests bypass the cache.
 */
import type { GraphQLResponse } from '@/types/wordpress';

export const WORDPRESS_API_URL =
  process.env.WORDPRESS_API_URL ?? 'https://your-wp-site.com/graphql';

export const DEFAULT_REVALIDATE_SECONDS = 3600;

export class WordPressGraphQLError extends Error {
  errors: NonNullable<GraphQLResponse<unknown>['errors']>;

  constructor(message: string, errors: NonNullable<GraphQLResponse<unknown>['errors']> = []) {
    super(message);
    this.name = 'WordPressGraphQLError';
    this.errors = errors;
  }
}

/** Tagged template helper so queries are syntax-highlighted by editors. */
export function gql(strings: TemplateStringsArray, ...values: unknown[]): string {
  return strings.reduce((result, string, index) => {
    const value = index > 0 ? String(values[index - 1] ?? '') : '';
    return result + value + string;
  }, '');
}

export interface QueryOptions {
  /** When true, bypasses the Next.js data cache (used for draft previews). */
  preview?: boolean;
  /** ISR revalidation window in seconds. */
  revalidate?: number;
  /** Cache tags for tag-based revalidation. */
  tags?: string[];
}

interface NextFetchRequestInit extends RequestInit {
  next?: { revalidate?: number; tags?: string[] };
}

export async function wpQuery<TData, TVariables extends Record<string, unknown> = Record<string, unknown>>(
  query: string,
  variables: TVariables = {} as TVariables,
  options: QueryOptions = {},
): Promise<TData> {
  const { preview = false, revalidate = DEFAULT_REVALIDATE_SECONDS, tags = [] } = options;

  const init: NextFetchRequestInit = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  };

  if (preview) {
    init.cache = 'no-store';
  } else {
    init.next = { revalidate, tags: ['wordpress', ...tags] };
  }

  let response: Response;
  try {
    response = await fetch(WORDPRESS_API_URL, init);
  } catch (error) {
    throw new WordPressGraphQLError(
      `Unable to reach WPGraphQL at ${WORDPRESS_API_URL}: ${(error as Error).message}`,
    );
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new WordPressGraphQLError(
      `WPGraphQL responded with ${response.status} ${response.statusText}${body ? `: ${body.slice(0, 300)}` : ''}`,
    );
  }

  let payload: GraphQLResponse<TData>;
  try {
    payload = (await response.json()) as GraphQLResponse<TData>;
  } catch (error) {
    throw new WordPressGraphQLError(`Invalid JSON from WPGraphQL: ${(error as Error).message}`);
  }

  if (payload.errors?.length) {
    throw new WordPressGraphQLError(
      payload.errors.map((error) => error.message).join('; '),
      payload.errors,
    );
  }

  if (!payload.data) {
    throw new WordPressGraphQLError('WPGraphQL returned an empty response.');
  }

  return payload.data;
}
