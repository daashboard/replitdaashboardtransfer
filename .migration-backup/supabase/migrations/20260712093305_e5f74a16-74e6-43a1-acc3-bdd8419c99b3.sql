ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS read_topics text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS tools_used text[] NOT NULL DEFAULT '{}';