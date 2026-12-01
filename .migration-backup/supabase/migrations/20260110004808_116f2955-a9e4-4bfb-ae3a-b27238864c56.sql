-- Add credit score fields to vehicle_profiles table
ALTER TABLE public.vehicle_profiles
ADD COLUMN credit_score INTEGER,
ADD COLUMN credit_bureau TEXT;