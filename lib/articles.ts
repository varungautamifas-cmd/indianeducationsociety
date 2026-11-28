import { getAdminDb } from './supabase';
import type { Article } from './types';
export async function getPublishedArticles(limit = 30, category?: string, subcategory?: string, offset = 0): Promise<Article[]> {
  try {
    const db = getAdminDb();
    let q = db.from('articles').select('*').eq('status','published').neq('noindex',true).order('published_at',{ascending:false}).range(offset, offset + limit - 1);
    if (category) q = q.eq('category_slug', category);
    if (subcategory) q = q.eq('subcategory', subcategory);
    const {data,error} = await q;
    if (error) throw error;
    return (data || []) as Article[];
  } catch (e) { console.error('Published article query:',e); return []; }
}
export async function getPublishedArticle(slug: string): Promise<Article|null> {
  try { const {data,error}=await getAdminDb().from('articles').select('*').eq('status','published').eq('slug',slug).maybeSingle(); if(error) throw error; return data as Article|null; } catch(e){console.error('Article query:',e);return null;}
}

export async function getTopStories(limit = 6): Promise<Article[]> {
  try {
    const { data, error } = await getAdminDb().from('articles').select('*').eq('status','published').eq('top_story',true).neq('noindex',true).order('published_at',{ascending:false}).limit(limit);
    if (error) throw error;
    return (data || []) as Article[];
  } catch (e) { console.error('Top stories query:',e); return []; }
}
