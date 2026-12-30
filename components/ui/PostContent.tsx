interface PostContentProps {
  html: string | null | undefined;
}

/**
 * Renders classic WordPress HTML content when structured Gutenberg blocks are
 * not available. Styles are scoped through the `.wp-content` class in globals.css.
 */
export default function PostContent({ html }: PostContentProps) {
  if (!html) return null;
  return <div className="wp-content" dangerouslySetInnerHTML={{ __html: html }} />;
}
