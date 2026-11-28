import type { MetadataRoute } from 'next';
import { getAdminDb } from '@/lib/supabase';
import { categories, studyAbroadSubcategories } from '@/lib/categories';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const categoryPages = categories
    .map(c => ({ url: `${base}/category/${c.slug}`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.7 }));
  const subcategoryPages = studyAbroadSubcategories.map(s => ({
    url: `${base}/category/study-abroad/${s.slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.65
  }));
  const staticPages: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date(), changeFrequency: 'hourly', priority: 1 },
    ...categoryPages,
    ...subcategoryPages
  ];
  try {
    const { data } = await getAdminDb()
      .from('articles')
      .select('slug,updated_at')
      .eq('status','published')
      .neq('noindex',true)
      .not('slug','is',null)
      .limit(5000);
    return [...staticPages, ...(data || []).filter(a => a.slug).map(a => ({
      url: `${base}/article/${a.slug}`,
      lastModified: a.updated_at ? new Date(a.updated_at) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6
    }))];
  } catch {
    return staticPages;
  }
}
