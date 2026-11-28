'use client';
import { useEffect, useMemo, useState } from 'react';

type Article = {
  id: string; slug: string; original_headline: string; headline: string; summary: string; body: string;
  source_name: string; source_url: string; published_at: string | null; edited_at: string | null;
  category_slug: string; tags: string[]; why_it_matters: string | null; status: 'pending_review' | 'published';
};
const categories = [
  ['india-education','India Education'],['study-abroad','Study Abroad'],['universities','Universities'],
  ['entrance-exams','Entrance Exams'],['scholarships','Scholarships'],['edtech','EdTech'],
  ['careers','Careers'],['research','Research'],['global-education','Global Education'],
];

export default function ArticleEditor() {
  const [signedIn, setSignedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [filter, setFilter] = useState('pending_review');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const selected = articles.find(a => a.id === selectedId) || null;
  const visible = useMemo(() => articles.filter(a => filter === 'all' || a.status === filter), [articles, filter]);
  const [form, setForm] = useState({ headline:'', summary:'', body:'', category_slug:'india-education', tags:'', why_it_matters:'' });

  async function loadArticles() {
    const res = await fetch('/api/admin/articles', { cache: 'no-store' });
    if (res.status === 401) { setSignedIn(false); return; }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not load articles.');
    setArticles(data.articles || []);
  }
  useEffect(() => { if (signedIn) loadArticles().catch(e => setMessage(e.message)); }, [signedIn]);
  useEffect(() => {
    if (!selected) { setForm({ headline:'', summary:'', body:'', category_slug:'india-education', tags:'', why_it_matters:'' }); return; }
    setForm({ headline:selected.headline || '', summary:selected.summary || '', body:selected.body || '', category_slug:selected.category_slug || 'india-education', tags:(selected.tags || []).join(', '), why_it_matters:selected.why_it_matters || '' });
  }, [selectedId]);

  async function login(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage('');
    try { const res = await fetch('/api/admin/login', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({password}) }); const data = await res.json(); if (!res.ok) throw new Error(data.error || 'Sign-in failed.'); setPassword(''); setSignedIn(true); }
    catch (e:any) { setMessage(e.message); } finally { setBusy(false); }
  }
  async function save(publish: boolean) {
    if (!selected) return;
    setBusy(true); setMessage('');
    try {
      const res = await fetch(`/api/articles/${selected.id}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ ...form, tags:form.tags.split(',').map(t=>t.trim()).filter(Boolean), publish }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || 'Save failed.');
      setMessage(publish ? (selected.status === 'published' ? 'Changes republished.' : 'Article published.') : 'Draft saved.');
      await loadArticles();
    } catch (e:any) { setMessage(e.message); } finally { setBusy(false); }
  }
  async function logout() { await fetch('/api/admin/login', { method:'DELETE' }); setSignedIn(false); setArticles([]); setSelectedId(''); }

  if (!signedIn) return <section className="editor-login"><div className="eyebrow">Private editor access</div><h2>Newsroom sign in</h2><p>Use the editor password configured in your Vercel environment variables.</p><form onSubmit={login}><label>Editor password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required /></label><button className="btn" disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form>{message&&<p className="editor-message">{message}</p>}</section>;

  return <section className="editor-workspace"><div className="editor-toolbar"><div><div className="eyebrow">Editorial desk</div><h2>Article workspace</h2></div><button className="btn secondary" onClick={logout}>Sign out</button></div>
    <div className="editor-grid"><aside className="editor-list"><div className="editor-filter"><label>Show<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="pending_review">Pending review</option><option value="published">Published</option><option value="all">All articles</option></select></label><button className="btn secondary" onClick={()=>loadArticles().catch(e=>setMessage(e.message))}>Refresh</button></div>{visible.map(a=><button key={a.id} className={`editor-item ${selectedId===a.id?'active':''}`} onClick={()=>setSelectedId(a.id)}><strong>{a.headline}</strong><small>{a.status==='published'?'Published':'Needs review'} · {a.source_name}</small></button>)}{visible.length===0&&<p className="editor-empty">No articles in this view yet. Run the RSS collection after adding sources.</p>}</aside>
      <div className="editor-form">{selected ? <><div className="source-card"><strong>Original source: {selected.source_name}</strong><a href={selected.source_url} target="_blank" rel="noreferrer">Open original article ↗</a><small>Original headline: {selected.original_headline}</small></div>
        <label>Headline<input value={form.headline} onChange={e=>setForm({...form,headline:e.target.value})} maxLength={220}/></label>
        <label>Short summary<textarea value={form.summary} onChange={e=>setForm({...form,summary:e.target.value})} rows={3} maxLength={800}/></label>
        <label>Full original article written by your editorial team<textarea className="body-editor" value={form.body} onChange={e=>setForm({...form,body:e.target.value})} rows={16} placeholder="Write an original report in your own words. Add relevant context, explain what it means for students or parents, and avoid copying the source article."/></label>
        <div className="editor-two-col"><label>Category<select value={form.category_slug} onChange={e=>setForm({...form,category_slug:e.target.value})}>{categories.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label>Tags (comma separated)<input value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})}/></label></div>
        <label>Why it matters<textarea value={form.why_it_matters} onChange={e=>setForm({...form,why_it_matters:e.target.value})} rows={3}/></label>
        <div className="editor-actions">{selected.status==='pending_review'&&<button className="btn secondary" disabled={busy} onClick={()=>save(false)}>Save draft</button>}<button className="btn" disabled={busy} onClick={()=>save(true)}>{busy?'Saving…':selected.status==='published'?'Republish changes':'Publish article'}</button><a className="btn secondary" href={`/article/${selected.slug}`} target="_blank" rel="noreferrer">Preview live page ↗</a></div>
        {message&&<p className="editor-message">{message}</p>}<p className="editor-footnote">The original source name and link are retained and displayed on the published article. Saving or republishing creates a revision snapshot.</p>
      </> : <div className="editor-empty large">Choose an article from the list to edit it. You can update published articles and republish them.</div>}</div></div>
  </section>;
}
