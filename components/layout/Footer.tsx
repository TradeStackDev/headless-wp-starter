import Link from 'next/link';
import Container from '@/components/ui/Container';
import { getSiteName } from '@/lib/wordpress';

export default function Footer() {
  const year = new Date().getFullYear();
  const siteName = getSiteName();

  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-50">
      <Container className="flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">{siteName}</p>
          <p className="mt-1 text-sm text-slate-500">
            Headless WordPress + Next.js starter. Content powered by WPGraphQL.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-4 text-sm text-slate-600">
          <Link href="/" className="hover:text-brand-700">
            Home
          </Link>
          <Link href="/blog" className="hover:text-brand-700">
            Blog
          </Link>
          <a href="https://www.wpgraphql.com" className="hover:text-brand-700" rel="noreferrer" target="_blank">
            WPGraphQL
          </a>
          <a href="https://nextjs.org" className="hover:text-brand-700" rel="noreferrer" target="_blank">
            Next.js
          </a>
        </nav>
      </Container>
      <Container className="border-t border-slate-200 py-5">
        <p className="text-xs text-slate-500">
          © {year} {siteName}. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
