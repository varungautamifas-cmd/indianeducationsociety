create extension if not exists pgcrypto;
do $$
begin
  create type article_status as enum (
    'pending_review',
    'published',
    'rejected',
    'archived'
  );
exception
  when duplicate_object then null;
end $$;
create table public.categories (id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, description text, parent_id uuid references public.categories(id), created_at timestamptz not null default now());
create table public.news_sources (id uuid primary key default gen_random_uuid(), name text not null, feed_url text unique not null, website_url text, source_type text not null default 'rss', category_slug text, active boolean not null default true, last_success_at timestamptz, last_error text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.admin_users (id uuid primary key references auth.users(id) on delete cascade, display_name text not null, role text not null check(role in ('admin','editor','writer')), created_at timestamptz not null default now());
create table public.ingestion_runs (id uuid primary key default gen_random_uuid(), status text not null default 'running', started_at timestamptz not null default now(), finished_at timestamptz, collected_count integer not null default 0, draft_count integer not null default 0, duplicate_count integer not null default 0, error_count integer not null default 0, details jsonb);
create table public.articles (id uuid primary key default gen_random_uuid(), slug text unique not null, original_headline text not null, headline text not null, summary text not null, source_name text not null, source_url text not null unique, published_at timestamptz, collected_at timestamptz not null default now(), category_slug text not null references public.categories(slug), subcategory text, tags text[] not null default '{}', why_it_matters text, confidence numeric(3,2) check(confidence between 0 and 1), needs_verification boolean not null default true, verification_notes text, status article_status not null default 'pending_review', source_id uuid references public.news_sources(id), ingestion_run_id uuid references public.ingestion_runs(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.article_revisions (id uuid primary key default gen_random_uuid(), article_id uuid not null references public.articles(id) on delete cascade, action text not null, snapshot jsonb not null, changed_by uuid references auth.users(id), created_at timestamptz not null default now());
create index articles_public_listing on public.articles(status,published_at desc) where status='published';
create index articles_category_listing on public.articles(category_slug,published_at desc) where status='published';
create index articles_review_queue on public.articles(created_at desc) where status='pending_review';
create index articles_tags_gin on public.articles using gin(tags);
create index sources_active on public.news_sources(active) where active=true;

insert into public.categories(slug,name,description) values
('india-education','India Education','Boards, schools, policy and education across India.'),('study-abroad','Study Abroad','International education, destinations and student mobility.'),('universities','Universities','Admissions, rankings, courses and campus developments.'),('entrance-exams','Entrance Exams','Exam updates, dates, results and preparation.'),('scholarships','Scholarships','Funding, grants, financial aid and awards.'),('edtech','EdTech','Technology, AI, online learning and education startups.'),('careers','Careers','Skills, employability and higher education outcomes.'),('research','Research','Academic research and scientific developments.'),('global-education','Global Education','International policy and global education trends.') on conflict(slug) do nothing;

alter table public.categories enable row level security;alter table public.news_sources enable row level security;alter table public.admin_users enable row level security;alter table public.articles enable row level security;alter table public.ingestion_runs enable row level security;alter table public.article_revisions enable row level security;
create policy "public read categories" on public.categories for select using(true);
create policy "public read published articles" on public.articles for select using(status='published');
create policy "admins read sources" on public.news_sources for select to authenticated using(exists(select 1 from public.admin_users u where u.id=auth.uid()));
create policy "admins manage sources" on public.news_sources for all to authenticated using(exists(select 1 from public.admin_users u where u.id=auth.uid() and u.role='admin')) with check(exists(select 1 from public.admin_users u where u.id=auth.uid() and u.role='admin'));
create policy "admins read articles" on public.articles for select to authenticated using(exists(select 1 from public.admin_users u where u.id=auth.uid()));
create policy "editors update articles" on public.articles for update to authenticated using(exists(select 1 from public.admin_users u where u.id=auth.uid() and u.role in ('admin','editor'))) with check(exists(select 1 from public.admin_users u where u.id=auth.uid() and u.role in ('admin','editor')));
create policy "admins read ingestion runs" on public.ingestion_runs for select to authenticated using(exists(select 1 from public.admin_users u where u.id=auth.uid()));
create policy "admins read revisions" on public.article_revisions for select to authenticated using(exists(select 1 from public.admin_users u where u.id=auth.uid()));
