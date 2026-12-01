-- Add review_links array to vehicle_profiles for car review links (YouTube, articles, etc.)
ALTER TABLE public.vehicle_profiles
ADD COLUMN review_links text[] DEFAULT '{}'::text[];