import { gql } from '../client';
import { BLOCK_FIELDS, MEDIA_FIELDS, PAGE_DETAIL_FIELDS } from '../fragments';

export const GET_PAGE_SLUGS = gql`
  query GetPageSlugs($first: Int = 100) {
    pages(first: $first) {
      nodes {
        id
        slug
        uri
        modified
      }
    }
  }
`;

/** Full page with Gutenberg block data, resolved by WordPress URI. */
export const GET_PAGE_BY_URI = gql`
  ${MEDIA_FIELDS}
  ${BLOCK_FIELDS}
  ${PAGE_DETAIL_FIELDS}
  query GetPageByUri($uri: ID!) {
    page(id: $uri, idType: URI) {
      ...PageDetailFields
    }
  }
`;

/** Fallback page query without the Blocks extension. */
export const GET_PAGE_CONTENT_BY_URI = gql`
  ${MEDIA_FIELDS}
  query GetPageContentByUri($uri: ID!) {
    page(id: $uri, idType: URI) {
      id
      databaseId
      slug
      uri
      title
      date
      modified
      content
      isFrontPage
      featuredImage {
        node {
          ...MediaFields
        }
      }
    }
  }
`;

/** Preview a draft page using its slug. */
export const GET_PAGE_PREVIEW_BY_SLUG = gql`
  ${MEDIA_FIELDS}
  ${BLOCK_FIELDS}
  ${PAGE_DETAIL_FIELDS}
  query GetPagePreviewBySlug($slug: ID!) {
    page(id: $slug, idType: SLUG, asPreview: true) {
      ...PageDetailFields
    }
  }
`;

export const GET_PAGE_PREVIEW_CONTENT_BY_SLUG = gql`
  ${MEDIA_FIELDS}
  query GetPagePreviewContentBySlug($slug: ID!) {
    page(id: $slug, idType: SLUG, asPreview: true) {
      id
      databaseId
      slug
      uri
      title
      date
      modified
      content
      isFrontPage
      featuredImage {
        node {
          ...MediaFields
        }
      }
    }
  }
`;

/** Resolve the site's static front page (when "Your homepage displays" is set to a page). */
export const GET_FRONT_PAGE = gql`
  ${MEDIA_FIELDS}
  ${BLOCK_FIELDS}
  ${PAGE_DETAIL_FIELDS}
  query GetFrontPage($uri: ID!) {
    page(id: $uri, idType: URI) {
      ...PageDetailFields
    }
  }
`;

export const GET_FRONT_PAGE_CONTENT = gql`
  ${MEDIA_FIELDS}
  query GetFrontPageContent($uri: ID!) {
    page(id: $uri, idType: URI) {
      id
      databaseId
      slug
      uri
      title
      date
      modified
      content
      isFrontPage
      featuredImage {
        node {
          ...MediaFields
        }
      }
    }
  }
`;
