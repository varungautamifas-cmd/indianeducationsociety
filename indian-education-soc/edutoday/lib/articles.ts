import { getAdminDb } from './supabase';
import type { Article } from './types';
export async function getPublishedArticles(limit = 30, category?: string): Promise<Article[]> {
  try { const db = getAdminDb(); let q = db.from('articles').select('*').eq('status','published').order('published_at',{ascending:false}).limit(limit); if(category) q=q.eq('category_slug',category); const {data,error}=await q; if(error) throw error; return (data||[]) as Article[]; } catch (e) { console.error('Published article query:',e); return []; }
}
export async function getPublishedArticle(slug: string): Promise<Article|null> {
  try { const {data,error}=await getAdminDb().from('articles').select('*').eq('status','published').eq('slug',slug).maybeSingle(); if(error) throw error; return data as Article|null; } catch(e){console.error('Article query:',e);return null;}
}
