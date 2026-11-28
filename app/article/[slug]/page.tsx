import { notFound } from 'next/navigation';
import { getPublishedArticle } from '@/lib/articles';
import { categories } from '@/lib/categories';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const a = await getPublishedArticle(params.slug);
  return a ? { title:a.headline, description:a.summary, alternates:{canonical:`/article/${a.slug}`}, openGraph:{title:a.headline,description:a.summary,type:'article',publishedTime:a.published_at||undefined,modifiedTime:a.edited_at||undefined} } : { title:'Story not found' };
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const a = await getPublishedArticle(params.slug);
  if (!a) return notFound();
  const paragraphs = String((a as any).body || a.summary).split(/\n\s*\n/).map((p:string)=>p.trim()).filter(Boolean);
  return <main className="article"><div className="eyebrow">{categories.find(c=>c.slug===a.category_slug)?.name||a.category_slug}</div><h1>{a.headline}</h1><p className="summary">{a.summary}</p><div className="story-meta">By The Indian Education Society Co. Editorial Desk · Published {a.published_at?new Date(a.published_at).toLocaleDateString('en-IN'):'Recently'}{(a as any).edited_at&&` · Updated ${new Date((a as any).edited_at).toLocaleDateString('en-IN')}`}</div><hr style={{border:0,borderTop:'1px solid var(--line)',margin:'28px 0'}}/><div className="article-content">{paragraphs.map((paragraph:string,i:number)=><p key={i}>{paragraph}</p>)}{a.why_it_matters&&<p><strong>Why it matters:</strong> {a.why_it_matters}</p>}</div><aside className="source-credit"><strong>Source & further reading</strong><p>This article is an original editorial summary and analysis by The Indian Education Society Co. For the source report and additional details, visit the original publisher.</p><a href={a.source_url} target="_blank" rel="noopener noreferrer">{a.source_name} — Read the original report ↗</a></aside><p className="story-meta">Tags: {a.tags.join(', ')}</p><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'NewsArticle','headline':a.headline,'datePublished':a.published_at,'dateModified':(a as any).edited_at||a.published_at,'author':{'@type':'Organization','name':'The Indian Education Society Co.'},'publisher':{'@type':'Organization','name':'The Indian Education Society Co.'},'isBasedOn':a.source_url,'mainEntityOfPage':`${process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000'}/article/${a.slug}`})}}/></main>;
}
