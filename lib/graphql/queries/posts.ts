import { gql } from '../client';
import {
  BLOCK_FIELDS,
  MEDIA_FIELDS,
  POST_CARD_FIELDS,
  POST_DETAIL_FIELDS,
} from '../fragments';

/** Paginated list of published posts for the blog index and homepage. */
export const GET_POSTS = gql`
  ${MEDIA_FIELDS}
  ${POST_CARD_FIELDS}
  query GetPosts($first: Int = 12, $after: String) {
    posts(
      first: $first
      after: $after
      where: { orderby: { field: DATE, order: DESC } }
    ) {
      nodes {
        ...PostCardFields
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

/** Latest posts for the homepage (no pagination). */
export const GET_LATEST_POSTS = gql`
  ${MEDIA_FIELDS}
  ${POST_CARD_FIELDS}
  query GetLatestPosts($first: Int = 3) {
    posts(first: $first, where: { orderby: { field: DATE, order: DESC } }) {
      nodes {
        ...PostCardFields
      }
    }
  }
`;

/** Slugs only — used by generateStaticParams and the sitemap. */
export const GET_POST_SLUGS = gql`
  query GetPostSlugs($first: Int = 100, $after: String) {
    posts(first: $first, after: $after, where: { orderby: { field: DATE, order: DESC } }) {
      nodes {
        slug
        modified
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

/** Full post with Gutenberg block data. */
export const GET_POST_BY_SLUG = gql`
  ${MEDIA_FIELDS}
  ${POST_CARD_FIELDS}
  ${BLOCK_FIELDS}
  ${POST_DETAIL_FIELDS}
  query GetPostBySlug($slug: String!) {
    postBy(slug: $slug) {
      ...PostDetailFields
    }
  }
`;

/**
 * Preview query — fetches the latest revision for a draft post.
 * `asPreview` requires WPGraphQL 1.9+.
 */
export const GET_POST_PREVIEW_BY_SLUG = gql`
  ${MEDIA_FIELDS}
  ${POST_CARD_FIELDS}
  ${BLOCK_FIELDS}
  ${POST_DETAIL_FIELDS}
  query GetPostPreviewBySlug($slug: ID!) {
    post(id: $slug, idType: SLUG, asPreview: true) {
      ...PostDetailFields
    }
  }
`;

/**
 * Fallback used when the WPGraphQL Blocks extension is not installed:
 * renders the classic `content` HTML field instead of structured blocks.
 */
export const GET_POST_CONTENT_BY_SLUG = gql`
  ${MEDIA_FIELDS}
  ${POST_CARD_FIELDS}
  query GetPostContentBySlug($slug: String!) {
    postBy(slug: $slug) {
      ...PostCardFields
      modified
      content
      tags {
        nodes {
          name
          slug
        }
      }
    }
  }
`;

export const GET_POST_PREVIEW_CONTENT_BY_SLUG = gql`
  ${MEDIA_FIELDS}
  ${POST_CARD_FIELDS}
  query GetPostPreviewContentBySlug($slug: ID!) {
    post(id: $slug, idType: SLUG, asPreview: true) {
      ...PostCardFields
      modified
      content
      tags {
        nodes {
          name
          slug
        }
      }
    }
  }
`;
