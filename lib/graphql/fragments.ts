import { gql } from './client';

export const MEDIA_FIELDS = gql`
  fragment MediaFields on MediaItem {
    sourceUrl
    altText
    mediaDetails {
      width
      height
    }
  }
`;

export const POST_CARD_FIELDS = gql`
  fragment PostCardFields on Post {
    id
    databaseId
    slug
    title
    date
    excerpt
    featuredImage {
      node {
        ...MediaFields
      }
    }
    categories {
      nodes {
        name
        slug
      }
    }
    author {
      node {
        name
        avatar {
          url
        }
      }
    }
  }
`;

/**
 * Core Gutenberg blocks exposed by WPGraphQL Blocks.
 * Unknown block types are safely skipped by the renderer.
 */
export const BLOCK_FIELDS = gql`
  fragment BlockFields on Block {
    name
    ... on CoreParagraphBlock {
      attributes {
        content
      }
    }
    ... on CoreHeadingBlock {
      attributes {
        content
        level
      }
    }
    ... on CoreImageBlock {
      attributes {
        url
        alt
        width
        height
      }
    }
    ... on CoreGalleryBlock {
      attributes {
        images {
          url
          alt
          width
          height
          caption
        }
      }
    }
    ... on CoreListBlock {
      attributes {
        ordered
        values
      }
    }
    ... on CoreQuoteBlock {
      attributes {
        content
        citation
      }
    }
    ... on CoreCodeBlock {
      attributes {
        content
      }
    }
  }
`;

export const POST_DETAIL_FIELDS = gql`
  fragment PostDetailFields on Post {
    ...PostCardFields
    modified
    content
    tags {
      nodes {
        name
        slug
      }
    }
    blocks {
      ...BlockFields
    }
  }
`;

export const PAGE_DETAIL_FIELDS = gql`
  fragment PageDetailFields on Page {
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
    blocks {
      ...BlockFields
    }
  }
`;
