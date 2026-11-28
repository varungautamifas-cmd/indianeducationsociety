import ArticleEditor from './ArticleEditor';
export const dynamic = 'force-dynamic';
export default function AdminPage() {
  return <main className="admin editorial-admin"><div className="eyebrow">The Indian Education Society Co. newsroom</div><h1>Editorial review & publishing</h1><p className="story-meta">Rewrite stories in your own words, keep original-source attribution, and publish or republish with revision history.</p><ArticleEditor /></main>;
}
