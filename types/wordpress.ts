/**
 * TypeScript types mirroring the WPGraphQL schema used by this starter.
 */

export interface MediaDetails {
  width?: number | null;
  height?: number | null;
}

export interface FeaturedImage {
  node: {
    sourceUrl: string;
    altText?: string | null;
    mediaDetails?: MediaDetails | null;
  };
}

export interface Term {
  name: string;
  slug: string;
}

export interface Author {
  node: {
    name: string;
    avatar?: { url: string } | null;
  };
}

export interface GalleryImage {
  url: string;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
  caption?: string | null;
}

export interface BlockAttributes {
  content?: string | null;
  level?: number | null;
  url?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
  caption?: string | null;
  ordered?: boolean | null;
  values?: string[] | null;
  citation?: string | null;
  images?: GalleryImage[] | null;
  // ACF block fields
  heading?: string | null;
  subheading?: string | null;
  ctaText?: string | null;
  ctaUrl?: string | null;
  backgroundImage?: string | { url?: string; sourceUrl?: string } | null;
  eyebrow?: string | null;
  variant?: string | null;
  data?: Record<string, unknown> | null;
  [key: string]: unknown;
}

export interface Block {
  name: string;
  attributes: BlockAttributes;
  innerBlocks?: Block[] | null;
}

export interface Post {
  id: string;
  databaseId?: number;
  slug: string;
  title: string;
  date: string;
  modified?: string;
  excerpt?: string | null;
  content?: string | null;
  featuredImage?: FeaturedImage | null;
  categories?: { nodes: Term[] } | null;
  tags?: { nodes: Term[] } | null;
  author?: Author | null;
  blocks?: Block[] | null;
}

export interface Page {
  id: string;
  databaseId?: number;
  slug: string;
  uri?: string;
  title: string;
  date?: string;
  modified?: string;
  content?: string | null;
  featuredImage?: FeaturedImage | null;
  blocks?: Block[] | null;
  isFrontPage?: boolean | null;
}

export interface PostConnection {
  nodes: Post[];
  pageInfo?: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
}

export interface PageConnection {
  nodes: Pick<Page, 'id' | 'slug' | 'uri'>[];
}

export interface MenuItem {
  id: string;
  label: string;
  uri?: string | null;
  url?: string | null;
  path?: string | null;
  target?: string | null;
}

export interface Menu {
  menuItems: {
    nodes: MenuItem[];
  };
}

export interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string; extensions?: Record<string, unknown> }>;
}

export interface PageProps {
  params: { slug: string };
  searchParams?: Record<string, string | string[] | undefined>;
}

export interface PostPageProps {
  params: { slug: string };
}
