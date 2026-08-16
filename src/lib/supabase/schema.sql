-- ============================================================
-- BrandPilot AI — Supabase Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---- Brands ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS brands (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  industry    TEXT DEFAULT '',
  audience    TEXT DEFAULT '',
  tone        TEXT[] DEFAULT '{}',
  personality TEXT[] DEFAULT '{}',
  values      TEXT[] DEFAULT '{}',
  products    TEXT[] DEFAULT '{}',
  services    TEXT[] DEFAULT '{}',
  goals       TEXT[] DEFAULT '{}',
  content_pillars        TEXT[] DEFAULT '{}',
  preferred_vocabulary   TEXT[] DEFAULT '{}',
  forbidden_vocabulary   TEXT[] DEFAULT '{}',
  ai_summary  TEXT,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their brands" ON brands
  FOR ALL USING (auth.uid() = user_id);

-- ---- Social Connections ---------------------------------------------------
CREATE TABLE IF NOT EXISTS social_connections (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id            UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  user_id             UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  platform            TEXT NOT NULL CHECK (platform IN ('instagram','linkedin','x')),
  access_token        TEXT NOT NULL,   -- store encrypted; decrypt server-side
  refresh_token       TEXT,
  token_expires_at    TIMESTAMPTZ,
  platform_user_id    TEXT NOT NULL,
  platform_username   TEXT NOT NULL,
  scopes              TEXT[] DEFAULT '{}',
  is_active           BOOLEAN DEFAULT true,
  last_synced_at      TIMESTAMPTZ,
  created_at          TIMESTAMPTZ DEFAULT now(),
  UNIQUE(brand_id, platform)
);

ALTER TABLE social_connections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their connections" ON social_connections
  FOR ALL USING (auth.uid() = user_id);

-- ---- Campaigns ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS campaigns (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id    UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  goal        TEXT NOT NULL,
  status      TEXT DEFAULT 'planning' CHECK (status IN ('planning','active','completed','paused')),
  platforms   TEXT[] DEFAULT '{}',
  strategy    JSONB,
  start_date  DATE,
  end_date    DATE,
  created_at  TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their campaigns" ON campaigns
  FOR ALL USING (auth.uid() = user_id);

-- ---- Posts ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS posts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id       UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  brand_id          UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  platform          TEXT NOT NULL,
  content           TEXT NOT NULL,
  hashtags          TEXT[] DEFAULT '{}',
  score             INT CHECK (score >= 0 AND score <= 100),
  status            TEXT DEFAULT 'draft' CHECK (status IN ('draft','approved','scheduled','published','failed')),
  scheduled_at      TIMESTAMPTZ,
  published_at      TIMESTAMPTZ,
  platform_post_id  TEXT,
  platform_url      TEXT,
  metrics           JSONB DEFAULT '{}',
  created_at        TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their posts" ON posts
  FOR ALL USING (auth.uid() = brand_id);

-- ---- Comments -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS comments (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id               UUID REFERENCES posts(id) ON DELETE CASCADE,
  platform              TEXT NOT NULL,
  platform_comment_id   TEXT NOT NULL UNIQUE,
  author                TEXT NOT NULL,
  content               TEXT NOT NULL,
  sentiment             TEXT CHECK (sentiment IN ('positive','negative','neutral','mixed')),
  intent                TEXT DEFAULT 'unknown',
  priority              TEXT DEFAULT 'medium' CHECK (priority IN ('low','medium','high','critical')),
  ai_reply              TEXT,
  reply_status          TEXT DEFAULT 'pending' CHECK (reply_status IN ('pending','approved','rejected','sent')),
  created_at            TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- ---- Analytics Snapshots --------------------------------------------------
CREATE TABLE IF NOT EXISTS analytics_snapshots (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id    UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  platform    TEXT NOT NULL,
  date        DATE NOT NULL,
  reach       INT DEFAULT 0,
  impressions INT DEFAULT 0,
  likes       INT DEFAULT 0,
  comments    INT DEFAULT 0,
  shares      INT DEFAULT 0,
  saves       INT DEFAULT 0,
  followers   INT DEFAULT 0,
  clicks      INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(brand_id, platform, date)
);

ALTER TABLE analytics_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users own their analytics" ON analytics_snapshots
  FOR ALL USING (
    EXISTS (SELECT 1 FROM brands WHERE brands.id = brand_id AND brands.user_id = auth.uid())
  );

-- ---- Enable Realtime on key tables ----------------------------------------
ALTER PUBLICATION supabase_realtime ADD TABLE posts;
ALTER PUBLICATION supabase_realtime ADD TABLE comments;
ALTER PUBLICATION supabase_realtime ADD TABLE analytics_snapshots;

-- ---- Indexes for performance -----------------------------------------------
CREATE INDEX IF NOT EXISTS idx_posts_brand ON posts(brand_id);
CREATE INDEX IF NOT EXISTS idx_posts_campaign ON posts(campaign_id);
CREATE INDEX IF NOT EXISTS idx_posts_scheduled ON posts(scheduled_at) WHERE status = 'scheduled';
CREATE INDEX IF NOT EXISTS idx_comments_post ON comments(post_id);
CREATE INDEX IF NOT EXISTS idx_analytics_brand_date ON analytics_snapshots(brand_id, date DESC);
