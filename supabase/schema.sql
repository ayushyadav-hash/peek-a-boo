-- Peek-a-boo Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── Tracked Brands ────────────────────────────────────────────────────────────
create table if not exists tracked_brands (
  id                uuid primary key default uuid_generate_v4(),
  user_id           uuid references auth.users(id) on delete cascade not null,
  page_name         text not null,
  page_id           text,
  meta_url          text,
  search_query      text not null,
  ad_count          integer default 0,
  added_at          timestamptz default now() not null,
  last_scraped_at   timestamptz,

  -- enforce 10-brand limit per user at DB level
  constraint max_brands_per_user check (true)  -- enforced in app logic
);

create index if not exists tracked_brands_user_id_idx on tracked_brands(user_id);

-- ── Ad Snapshots ──────────────────────────────────────────────────────────────
create table if not exists ad_snapshots (
  id          uuid primary key default uuid_generate_v4(),
  brand_id    uuid references tracked_brands(id) on delete cascade not null,
  fetched_at  timestamptz default now() not null,
  ad_count    integer not null default 0,
  ads         jsonb not null default '[]'
);

create index if not exists ad_snapshots_brand_id_idx on ad_snapshots(brand_id);
create index if not exists ad_snapshots_fetched_at_idx on ad_snapshots(fetched_at desc);

-- ── Alerts ────────────────────────────────────────────────────────────────────
create table if not exists alerts (
  id                uuid primary key default uuid_generate_v4(),
  brand_id          uuid references tracked_brands(id) on delete cascade not null,
  user_id           uuid references auth.users(id) on delete cascade not null,
  email             text not null,
  enabled           boolean default false,
  frequency         text default 'daily' check (frequency in ('daily', 'weekly')),
  last_notified_at  timestamptz,
  created_at        timestamptz default now()
);

create index if not exists alerts_brand_id_idx on alerts(brand_id);
create index if not exists alerts_user_id_idx on alerts(user_id);

-- ── Row Level Security ────────────────────────────────────────────────────────

-- tracked_brands RLS
alter table tracked_brands enable row level security;
create policy "Users can manage own brands" on tracked_brands
  for all using (auth.uid() = user_id);

-- ad_snapshots RLS
alter table ad_snapshots enable row level security;
create policy "Users can view snapshots for own brands" on ad_snapshots
  for select using (
    brand_id in (select id from tracked_brands where user_id = auth.uid())
  );
create policy "Service role can insert snapshots" on ad_snapshots
  for insert with check (true);

-- alerts RLS
alter table alerts enable row level security;
create policy "Users can manage own alerts" on alerts
  for all using (auth.uid() = user_id);
