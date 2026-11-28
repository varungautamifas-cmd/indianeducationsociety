import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/supabase';
import { isEditorRequest } from '@/lib/editor-session';
import { revalidatePath } from 'next/cache';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isEditorRequest(req)) return NextResponse.json({ error: 'Please sign in to the editor.' }, { status: 401 });
  let input: any;
  try { input = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const headline = String(input.headline || '').trim();
  const summary = String(input.summary || '').trim();
  const body = String(input.body || '').trim();
  const category_slug = String(input.category_slug || '').trim();
  const tags = Array.isArray(input.tags) ? input.tags.map((t: unknown) => String(t).trim()).filter(Boolean).slice(0, 20) : [];
  const why_it_matters = String(input.why_it_matters || '').trim() || null;
  const subcategory = category_slug === 'study-abroad' ? (String(input.subcategory || '').trim() || null) : null;
  const seo_title = String(input.seo_title || '').trim() || null;
  const meta_description = String(input.meta_description || '').trim() || null;
  const top_story = input.top_story === true;
  const author_name = String(input.author_name || '').trim() || null;
  const image_url = String(input.image_url || '').trim() || null;
  const noindex = input.noindex === true;
  if (!headline || !summary || !body || !category_slug) return NextResponse.json({ error: 'Headline, summary, article body and category are required.' }, { status: 400 });
  if (headline.length > 220 || summary.length > 800 || body.length > 50000) return NextResponse.json({ error: 'Some text is longer than allowed.' }, { status: 400 });
  const allowedCategories = ['indian-education','ed-tech','study-abroad','career','research','scholarships'];
  const allowedSubcategories = ['usa','europe','asia','australia','new-zealand'];
  if (!allowedCategories.includes(category_slug)) return NextResponse.json({ error: 'Invalid category.' }, { status: 400 });
  if (subcategory && !allowedSubcategories.includes(subcategory)) return NextResponse.json({ error: 'Invalid Study Abroad subcategory.' }, { status: 400 });

  const db = getAdminDb();
  const { data: current, error: readError } = await db.from('articles').select('*').eq('id', params.id).maybeSingle();
  if (readError) return NextResponse.json({ error: readError.message }, { status: 500 });
  if (!current) return NextResponse.json({ error: 'Article not found.' }, { status: 404 });

  const publish = input.publish === true;
  if (current.status === 'published' && !publish) return NextResponse.json({ error: 'This article is already live. Use Republish changes to update the published version.' }, { status: 400 });
  const action = publish ? (current.status === 'published' ? 'republished' : 'published') : 'edited';
  const { error: revisionError } = await db.from('article_revisions').insert({ article_id: current.id, action, snapshot: current });
  if (revisionError) return NextResponse.json({ error: `Could not save revision: ${revisionError.message}` }, { status: 500 });

  const now = new Date().toISOString();
  const update: Record<string, unknown> = {
    headline, summary, body, category_slug, subcategory, tags, why_it_matters,
    seo_title, meta_description, top_story, author_name, image_url, noindex,
    edited_at: now, updated_at: now,
  };
  if (publish) {
    update.status = 'published';
    if (!current.published_at) update.published_at = now;
  } else if (current.status !== 'published') {
    update.status = 'draft';
  }
  const { error: updateError } = await db.from('articles').update(update).eq('id', current.id);
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 });
  revalidatePath('/');
  revalidatePath(`/article/${current.slug}`);
  revalidatePath(`/category/${category_slug}`);
  if (subcategory) revalidatePath(`/category/study-abroad/${subcategory}`);
  return NextResponse.json({ ok: true, status: publish ? 'published' : current.status, action });
}
