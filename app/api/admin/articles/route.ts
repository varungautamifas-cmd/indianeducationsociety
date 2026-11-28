import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/supabase';
import { isEditorRequest } from '@/lib/editor-session';

export async function GET(req: NextRequest) {
  if (!isEditorRequest(req)) return NextResponse.json({ error: 'Please sign in to the editor.' }, { status: 401 });
  const { data, error } = await getAdminDb()
    .from('articles')
    .select('id,slug,original_headline,headline,summary,body,source_name,source_url,published_at,edited_at,category_slug,subcategory,tags,why_it_matters,status,seo_title,meta_description,top_story,author_name,image_url,noindex,created_at')
    .in('status', ['draft', 'pending_review', 'published'])
    .order('updated_at', { ascending: false })
    .limit(150);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ articles: data || [] });
}
