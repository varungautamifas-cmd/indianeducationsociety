import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/supabase';
import { isEditorRequest } from '@/lib/editor-session';
import { revalidatePath } from 'next/cache';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isEditorRequest(req)) return NextResponse.json({ error: 'Please sign in to the editor.' }, { status: 401 });
  const db = getAdminDb();
  const { data: article, error } = await db.from('articles').select('*').eq('id', params.id).eq('status', 'pending_review').maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!article) return NextResponse.json({ error: 'Draft not found.' }, { status: 404 });
  const { error: revisionError } = await db.from('article_revisions').insert({ article_id: article.id, action: 'published', snapshot: article });
  if (revisionError) return NextResponse.json({ error: revisionError.message }, { status: 500 });
  const now = new Date().toISOString();
  const { error: updateError } = await db.from('articles').update({ status: 'published', published_at: now, edited_at: now, updated_at: now }).eq('id', article.id);
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 });
  revalidatePath('/');
  revalidatePath(`/article/${article.slug}`);
  revalidatePath(`/category/${article.category_slug}`);
  if (article.subcategory) revalidatePath(`/category/study-abroad/${article.subcategory}`);
  return NextResponse.json({ ok: true });
}
