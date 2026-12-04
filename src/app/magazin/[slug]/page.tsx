import { notFound } from 'next/navigation';
import { Magazine } from '@/components/chrome';
import { Breadcrumbs, PageHeading } from '@/components/catalogue';
import { getSitePage } from '@/lib/site-pages';
import { pageMetadata } from '@/lib/site';

export async function generateMetadata({
  params,
}: PageProps<'/magazin/[slug]'>) {
  const { slug } = await params;
  const page = getSitePage(slug);
  if (!page) notFound();
  return pageMetadata(page.title, `/magazin/${slug}`, page.paragraphs[0]);
}

export default async function SitePage({
  params,
}: PageProps<'/magazin/[slug]'>) {
  const { slug } = await params;
  const page = getSitePage(slug);
  if (!page) notFound();
  return (
    <Magazine>
      <Breadcrumbs items={[{ name: page.title, path: `/magazin/${slug}` }]} />
      <PageHeading title={page.title} />
      <div className="article-prose">
        {page.paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>
    </Magazine>
  );
}
