create table if not exists public.site_content (
  key text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  page text not null,
  viewed_at timestamptz not null default now()
);

-- Article likes: satu session hanya bisa like sekali per artikel
create table if not exists public.article_likes (
  id uuid not null default gen_random_uuid() primary key,
  article_id text not null,
  ip_hash text not null,
  created_at timestamptz not null default now(),
  constraint article_likes_unique unique (article_id, ip_hash)
);

-- Article comments: komentar publik per artikel
create table if not exists public.article_comments (
  id uuid not null default gen_random_uuid() primary key,
  article_id text not null,
  name text not null,
  comment text not null,
  created_at timestamptz not null default now()
);


alter table public.site_content enable row level security;
alter table public.page_views enable row level security;
alter table public.article_likes enable row level security;
alter table public.article_comments enable row level security;

-- Public website can read content, only authenticated users can modify.
drop policy if exists "Public can read site_content" on public.site_content;
create policy "Public can read site_content"
  on public.site_content
  for select
  using (true);

drop policy if exists "Authenticated can write site_content" on public.site_content;
create policy "Authenticated can write site_content"
  on public.site_content
  for all
  to authenticated
  using (true)
  with check (true);

-- Public website can push page view records, analytics read is admin-only.
drop policy if exists "Public can insert page_views" on public.page_views;
create policy "Public can insert page_views"
  on public.page_views
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated can read page_views" on public.page_views;
create policy "Authenticated can read page_views"
  on public.page_views
  for select
  to authenticated
  using (true);

-- Anyone can like/unlike articles
drop policy if exists "Public can insert article_likes" on public.article_likes;
create policy "Public can insert article_likes"
  on public.article_likes
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Public can delete own article_likes" on public.article_likes;
create policy "Public can delete own article_likes"
  on public.article_likes
  for delete
  to anon, authenticated
  using (true);

drop policy if exists "Public can read article_likes" on public.article_likes;
create policy "Public can read article_likes"
  on public.article_likes
  for select
  using (true);

-- Anyone can read & post comments
drop policy if exists "Public can read article_comments" on public.article_comments;
create policy "Public can read article_comments"
  on public.article_comments
  for select
  using (true);

drop policy if exists "Public can insert article_comments" on public.article_comments;
create policy "Public can insert article_comments"
  on public.article_comments
  for insert
  to anon, authenticated
  with check (true);

-- Only authenticated (admin) can delete comments
drop policy if exists "Authenticated can delete article_comments" on public.article_comments;
create policy "Authenticated can delete article_comments"
  on public.article_comments
  for delete
  to authenticated
  using (true);

-- =========================================================================
-- Supabase Storage Setup (site-images bucket)
-- =========================================================================

-- Create storage bucket for images if not exists
insert into storage.buckets (id, name, public)
values ('site-images', 'site-images', true)
on conflict (id) do nothing;

-- Kebijakan Akses Publik Supabase Storage site-images
drop policy if exists "Public read site-images" on storage.objects;
create policy "Public read site-images"
  on storage.objects for select
  using (bucket_id = 'site-images');

drop policy if exists "Authenticated insert site-images" on storage.objects;
create policy "Authenticated insert site-images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'site-images');

drop policy if exists "Authenticated update site-images" on storage.objects;
create policy "Authenticated update site-images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'site-images');

drop policy if exists "Authenticated delete site-images" on storage.objects;
create policy "Authenticated delete site-images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'site-images');


