-- Safely upgrades the publication taxonomy and editorial metadata.
-- This migration is additive and preserves existing article rows.

do $$
begin
  alter type article_status add value if not exists 'draft';
exception
  when duplicate_object then null;
end $$;

alter table public.articles
  add column if not exists body text not null default '',
  add column if not exists edited_at timestamptz,
  add column if not exists seo_title text,
  add column if not exists meta_description text,
  add column if not exists top_story boolean not null default false,
  add column if not exists author_name text,
  add column if not exists image_url text,
  add column if not exists noindex boolean not null default false;

insert into public.categories(slug, name, description) values
  ('top-stories', 'Top Stories', 'Important education stories selected by our editors'),
  ('indian-education', 'Indian Education', 'Boards, schools, policy and education across India'),
  ('ed-tech', 'Ed-Tech', 'Technology, AI, online learning and education innovation'),
  ('study-abroad', 'Study Abroad', 'International education, destinations and student mobility'),
  ('career', 'Career', 'Skills, employability and higher education outcomes'),
  ('research', 'Research', 'Academic research and scientific developments'),
  ('scholarships', 'Scholarships', 'Funding, grants, financial aid and awards')
on conflict(slug) do update set name = excluded.name, description = excluded.description;

-- Map legacy categories to the new canonical taxonomy.
update public.articles set category_slug = 'indian-education'
where category_slug in ('india-education', 'universities', 'entrance-exams', 'global-education');
update public.articles set category_slug = 'ed-tech' where category_slug = 'edtech';
update public.articles set category_slug = 'career' where category_slug = 'careers';
update public.articles set category_slug = 'research' where category_slug = 'research';
update public.articles set category_slug = 'scholarships' where category_slug = 'scholarships';

-- Remove legacy category rows only after article remapping.
delete from public.categories
where slug in ('india-education', 'universities', 'entrance-exams', 'edtech', 'careers', 'global-education');

-- Add Study Abroad subcategories under the parent category.
do $$
declare parent_id uuid;
begin
  select id into parent_id from public.categories where slug = 'study-abroad';
  insert into public.categories(slug, name, description, parent_id) values
    ('usa', 'USA', 'Study in the United States', parent_id),
    ('europe', 'Europe', 'Study in Europe', parent_id),
    ('asia', 'Asia', 'Study in Asia', parent_id),
    ('australia', 'Australia', 'Study in Australia', parent_id),
    ('new-zealand', 'New Zealand', 'Study in New Zealand', parent_id)
  on conflict(slug) do update set name = excluded.name, description = excluded.description, parent_id = excluded.parent_id;
end $$;

create index if not exists articles_top_stories_listing
  on public.articles(status, top_story, published_at desc)
  where status = 'published' and top_story = true;
