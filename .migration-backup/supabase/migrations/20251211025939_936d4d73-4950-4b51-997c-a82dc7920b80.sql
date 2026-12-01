-- Add valuation_links column to vehicle_profiles table
ALTER TABLE public.vehicle_profiles
ADD COLUMN valuation_links text[] DEFAULT '{}';