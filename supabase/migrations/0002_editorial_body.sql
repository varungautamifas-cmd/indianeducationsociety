-- Adds an original, editor-written article body and an edit timestamp.
-- Safe to run more than once.
alter table public.articles
  add column if not exists body text not null default '',
  add column if not exists edited_at timestamptz;
