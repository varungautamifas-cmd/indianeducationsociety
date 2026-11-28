import { notFound } from 'next/navigation';
import { getPublishedArticle } from '@/lib/articles';
import { categories } from '@/lib/categories';
import type { Metadata } from 'next';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const article = await getPublishedArticle(params.slug);
  if (!article) return { title: 'Story not found', robots: { index: false, follow: false } };
  const title = article.seo_title || article.headline;
  const description = article.meta_description || article.summary;
  const url = `${baseUrl}/article/${article.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: article.noindex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      siteName: 'The Education Society',
      publishedTime: article.published_at || undefined,
      modifiedTime: article.edited_at || article.published_at || undefined,
      authors: [article.author_name || 'The Education Society Editorial Desk'],
      images: article.image_url ? [{ url: article.image_url }] : undefined
    },
    twitter: { card: article.image_url ? 'summary_large_image' : 'summary', title, description, images: article.image_url ? [article.image_url] : undefined }
  };
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const article = await getPublishedArticle(params.slug);
  if (!article) return notFound();
  const category = categories.find(c => c.slug === article.category_slug);
  const paragraphs = String(article.body || article.summary).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  const url = `${baseUrl}/article/${article.slug}`;
  const newsArticle = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.headline,
    description: article.meta_description || article.summary,
    url,
    mainEntityOfPage: url,
    image: article.image_url ? [article.image_url] : undefined,
    datePublished: article.published_at,
    dateModified: article.edited_at || article.published_at,
    author: { '@type': 'Person', name: article.author_name || 'The Education Society Editorial Desk' },
    publisher: { '@type': 'NewsMediaOrganization', name: 'The Education Society', url: baseUrl },
    isBasedOn: article.source_url
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      ...(category ? [{ '@type': 'ListItem', position: 2, name: category.name, item: `${baseUrl}/category/${category.slug}` }] : []),
      { '@type': 'ListItem', position: category ? 3 : 2, name: article.headline, item: url }
    ]
  };
  return <main className="article">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify([newsArticle, breadcrumb])}} />
    {category && <div className="eyebrow"><a href={`/category/${category.slug}`}>{category.name}</a>{article.subcategory ? ` / ${article.subcategory}` : ''}</div>}
    <h1>{article.headline}</h1>
    <p className="summary">{article.summary}</p>
    <div className="story-meta">By {article.author_name || 'The Education Society Editorial Desk'} · Published {article.published_at ? new Date(article.published_at).toLocaleDateString('en-IN') : 'Recently'}{article.edited_at && ` · Updated ${new Date(article.edited_at).toLocaleDateString('en-IN')}`}</div>
    <hr style={{border:0,borderTop:'1px solid var(--line)',margin:'28px 0'}} />
    <div className="article-content">{paragraphs.map((paragraph, i)=><p key={i}>{paragraph}</p>)}{article.why_it_matters && <p><strong>Why it matters:</strong> {article.why_it_matters}</p>}</div>
    <aside className="source-credit"><strong>Source &amp; further reading</strong><p>This article is an original editorial report from The Education Society. Read the original publisher’s report for further details.</p><a href={article.source_url} target="_blank" rel="noopener noreferrer">{article.source_name} — Read the original report ↗</a></aside>
    {article.tags.length > 0 && <p className="story-meta">Tags: {article.tags.join(', ')}</p>}
  </main>;
}
