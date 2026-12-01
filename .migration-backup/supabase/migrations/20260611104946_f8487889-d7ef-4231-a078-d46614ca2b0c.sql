ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS credit_score INTEGER;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS credit_bureau TEXT;