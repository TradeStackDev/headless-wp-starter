import ButtonLink from '@/components/ui/ButtonLink';
import Container from '@/components/ui/Container';

export default function NotFound() {
  return (
    <Container size="narrow" className="py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">404</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900">Page not found</h1>
      <p className="mt-4 text-lg text-slate-600">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <ButtonLink href="/">Back home</ButtonLink>
        <ButtonLink href="/blog" variant="secondary">
          Browse the blog
        </ButtonLink>
      </div>
    </Container>
  );
}
