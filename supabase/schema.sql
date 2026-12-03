-- RagaWellness Supabase PostgreSQL Schema
-- Run this script in the Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)

-- 1. Create the Users table
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  date_of_birth TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  token_version INTEGER DEFAULT 1
);

-- Case-insensitive index on email for high-performance lookups
CREATE INDEX IF NOT EXISTS idx_users_email_lower ON public.users (LOWER(email));

-- 2. Create the Password Reset Tokens table
CREATE TABLE IF NOT EXISTS public.reset_tokens (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at BIGINT NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  used_at BIGINT,
  created_at BIGINT NOT NULL
);

-- Indexes for reset tokens
CREATE INDEX IF NOT EXISTS idx_reset_tokens_hash ON public.reset_tokens (token_hash);
CREATE INDEX IF NOT EXISTS idx_reset_tokens_email ON public.reset_tokens (LOWER(email));

-- 3. Create the Server Sessions table (PostgreSQL-backed session storage)
CREATE TABLE IF NOT EXISTS public.sessions (
  sid VARCHAR(255) PRIMARY KEY,
  sess JSONB NOT NULL,
  expire TIMESTAMPTZ NOT NULL,
  user_id TEXT
);

-- Indexes for sessions
CREATE INDEX IF NOT EXISTS idx_sessions_expire ON public.sessions (expire);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON public.sessions (user_id);

-- 4. Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reset_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

-- Policies: allow server-side service role key full access exclusively
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'users' AND policyname = 'Service role full access on users'
  ) THEN
    CREATE POLICY "Service role full access on users" ON public.users
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'reset_tokens' AND policyname = 'Service role full access on reset_tokens'
  ) THEN
    CREATE POLICY "Service role full access on reset_tokens" ON public.reset_tokens
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'sessions' AND policyname = 'Service role full access on sessions'
  ) THEN
    CREATE POLICY "Service role full access on sessions" ON public.sessions
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END
$$;
