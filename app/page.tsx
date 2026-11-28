import { getPublishedArticles, getTopStories } from '@/lib/articles';
import { categories } from '@/lib/categories';
export const revalidate = 180;

export default async function Home() {
  const [articles, topStories] = await Promise.all([getPublishedArticles(24), getTopStories(6)]);
  const curated = topStories;
  const lead = curated[0];
  const secondary = curated.slice(1, 4);
  return <main className="shell home">
    <div className="edition-bar"><span>Independent education journalism</span><span>India · World · Campus</span></div>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow">The education briefing</div><h1>Education is changing.<br/><em>Stay informed.</em></h1><p>Clear, considered reporting on the policies, people and ideas shaping education in India and around the world.</p><a className="text-link" href="#latest">Explore the latest stories <span>↘</span></a></div>
      <aside className="hero-panel"><div className="panel-kicker">Our editorial promise</div><div className="panel-rule"/><h2>Facts first.<br/>Context always.</h2><p>Education news deserves more than headlines. We bring developments into focus for students, families, educators and institutions.</p><div className="panel-bottom">A publication of<br/><strong>The Education Society</strong></div></aside>
    </section>
    <section id="latest" className="latest-section">
      <div className="section-head"><div><div className="eyebrow">From the newsroom</div><h2>Top Stories</h2></div><span className="section-note">Selected and reviewed by our editorial team</span></div>
      {lead ? <div className="feature-layout"><article className="feature-story"><a href={`/article/${lead.slug}`}><div className="feature-art"><span className="art-label">THE EDUCATION BRIEF</span><span className="art-monogram">TES</span><span className="art-line"/></div><div className="story-meta"><span className="category">{categories.find(c=>c.slug===lead.category_slug)?.name||lead.category_slug}</span><span>—</span><span>{lead.source_name}</span></div><h3>{lead.headline}</h3><p>{lead.summary}</p></a></article><div className="secondary-stories">{secondary.map(a=><article className="compact-story" key={a.id}><div className="story-meta"><span className="category">{categories.find(c=>c.slug===a.category_slug)?.name||a.category_slug}</span><span>—</span><span>{a.source_name}</span></div><a href={`/article/${a.slug}`}><h3>{a.headline}</h3><p>{a.summary}</p></a></article>)}</div></div> : <div className="empty newsroom-empty"><div className="empty-mark">TES</div><div><div className="eyebrow">Newsroom in preparation</div><h3>Our first stories are being reviewed.</h3><p>New articles will appear here once they have been verified and approved by our editors.</p></div></div>}
    </section>
    <section className="explore-section"><div className="section-head"><div><div className="eyebrow">Browse by subject</div><h2>Explore education</h2></div><span className="section-note">India and the world</span></div><div className="category-grid">{categories.map((c,i)=><a className="category-tile" key={c.slug} href={`/category/${c.slug}`}><span className="tile-number">{String(i+1).padStart(2,'0')}</span><div><h3>{c.name}</h3><p>{c.description}</p></div><span className="tile-arrow">↗</span></a>)}</div></section>
    <section className="newsletter-band"><div><div className="eyebrow">A sharper view of education</div><h2>Stay curious.<br/><em>Stay informed.</em></h2></div><p>Follow the decisions, discoveries and opportunities shaping the next generation.</p><a href="#latest" className="newsletter-link">Read the latest <span>→</span></a></section>
  </main>;
}
