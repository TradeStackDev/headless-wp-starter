import type { ComponentType } from 'react';
import type { Block, BlockAttributes } from '@/types/wordpress';
import AcfCta from './AcfCta';
import AcfHero from './AcfHero';
import Code from './Code';
import Gallery from './Gallery';
import Heading from './Heading';
import Image from './Image';
import List from './List';
import Paragraph from './Paragraph';
import Quote from './Quote';

/** Maps Gutenberg block names to React components. */
export const blockComponents: Record<string, ComponentType<BlockAttributes>> = {
  'core/paragraph': Paragraph,
  'core/heading': Heading,
  'core/image': Image,
  'core/gallery': Gallery,
  'core/list': List,
  'core/quote': Quote,
  'core/code': Code,
  'acf/hero': AcfHero,
  'acf/cta': AcfCta,
};

function normalizeBlockName(name: string): string {
  // WPGraphQL Blocks may return names with a leading slash (e.g. "/core/paragraph").
  return name.replace(/^\/+/, '').toLowerCase();
}

interface RenderBlockProps {
  block: Block;
  index: number;
}

function RenderBlock({ block, index }: RenderBlockProps) {
  const name = normalizeBlockName(block.name ?? '');
  const Component = blockComponents[name];

  return (
    <div data-block={name} key={`${name}-${index}`}>
      {Component ? <Component {...(block.attributes ?? {})} /> : null}
      {block.innerBlocks?.length ? (
        <BlockRenderer blocks={block.innerBlocks} />
      ) : null}
    </div>
  );
}

interface BlockRendererProps {
  blocks: Block[] | null | undefined;
  className?: string;
}

/**
 * Renders an array of Gutenberg blocks using the component map above.
 * Unknown blocks are ignored, so new WordPress blocks never break the page.
 */
export function BlockRenderer({ blocks, className }: BlockRendererProps) {
  if (!blocks?.length) return null;
  return (
    <div className={className}>
      {blocks.map((block, index) => (
        <RenderBlock block={block} index={index} key={`${block.name}-${index}`} />
      ))}
    </div>
  );
}

export default BlockRenderer;
