import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { categories, studyAbroadSubcategories } from '@/lib/categories';
import { getPublishedArticles, getTopStories } from '@/lib/articles';

export const revalidate = 180;
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export async function generateMetadata({ params }: { params: { slug?: string[] } }): Promise<Metadata> {
  const [slug, subslug] = params.slug || [];
  const category = categories.find(c => c.slug === slug);
  const subcategory = studyAbroadSubcategories.find(s => s.slug === subslug);
  if (!category || (slug === 'study-abroad' && subslug && !subcategory) || (subslug && slug !== 'study-abroad')) {
    return { title: 'Category not found', robots: { index: false, follow: false } };
  }
  const name = subcategory ? `${subcategory.name} | ${category.name}` : category.name;
  const path = `/category/${[slug, subslug].filter(Boolean).join('/')}`;
  return { title: name, description: category.description, alternates: { canonical: `${baseUrl}${path}` }, robots: { index: true, follow: true } };
}

export default async function CategoryPage({ params, searchParams }: { params: { slug?: string[] }; searchParams: { page?: string } }) {
  const [slug, subslug] = params.slug || [];
  if (!slug) return notFound();
  const category = categories.find(c => c.slug === slug);
  const subcategory = studyAbroadSubcategories.find(s => s.slug === subslug);
  if (!category || (slug === 'study-abroad' && subslug && !subcategory) || (subslug && slug !== 'study-abroad')) return notFound();

  const page = Math.max(1, Number.parseInt(searchParams.page || '1', 10) || 1);
  const offset = (page - 1) * 24;
  const rows = slug === 'top-stories'
    ? await getTopStories(25)
    : await getPublishedArticles(25, category.slug, subslug, offset);
  const articles = rows.slice(0, 24);
  const hasNext = rows.length > 24;
  const name = subcategory ? `${subcategory.name} ${category.name}` : category.name;
  const path = `/category/${[slug, subslug].filter(Boolean).join('/')}`;

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: category.name, item: `${baseUrl}/category/${slug}` },
      ...(subcategory ? [{ '@type': 'ListItem', position: 3, name: subcategory.name, item: `${baseUrl}${path}` }] : [])
    ]
  };

  return <main className="shell">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(breadcrumb)}} />
    <section className="hero"><div><div className="eyebrow">{category.name} / Coverage</div><h1>{name}</h1><p>{category.description}</p></div></section>
    {slug === 'study-abroad' && <nav className="nav" aria-label="Study Abroad destinations">{studyAbroadSubcategories.map(s=><a key={s.slug} href={`/category/study-abroad/${s.slug}`}>{s.name}</a>)}</nav>}
    <div className="section-head"><h2>{page > 1 ? `Page ${page}: ` : ''}Latest in {name}</h2></div>
    {articles.length ? <section className="grid">{articles.map(a=><article className="story" key={a.id}><a href={`/article/${a.slug}`}><div className="placeholder">TES</div><div className="story-body"><div className="story-meta">{a.source_name} · {a.published_at ? new Date(a.published_at).toLocaleDateString('en-IN') : 'Recently'}</div><h3>{a.headline}</h3><p>{a.summary}</p></div></a></article>)}</section> : <div className="empty">No published stories in this section yet.</div>}
    {page > 1 || hasNext ? <nav className="pagination" aria-label="Category pagination">{page > 1 && <a rel="prev" href={`${path}?page=${page - 1}`}>← Previous</a>}<span>Page {page}</span>{hasNext && <a rel="next" href={`${path}?page=${page + 1}`}>Next →</a>}</nav> : null}
  </main>;
}
