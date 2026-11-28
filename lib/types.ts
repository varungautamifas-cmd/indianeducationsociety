export type ArticleStatus = 'draft' | 'pending_review' | 'published' | 'rejected' | 'archived';
export type Article = {
  id: string; slug: string; original_headline: string; headline: string; summary: string;
  source_name: string; source_url: string; published_at: string | null; collected_at: string;
  category_slug: string; subcategory: string | null; tags: string[]; status: ArticleStatus;
  confidence: number | null; why_it_matters: string | null; created_at: string;
  body?: string; edited_at?: string | null; seo_title?: string | null;
  meta_description?: string | null; top_story?: boolean; author_name?: string | null;
  image_url?: string | null; noindex?: boolean;
};
