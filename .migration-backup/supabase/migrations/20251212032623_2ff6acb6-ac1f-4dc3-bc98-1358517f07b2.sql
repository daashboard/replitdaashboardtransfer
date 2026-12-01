-- Add city and state columns to vehicle_profiles for dealership location
ALTER TABLE public.vehicle_profiles 
ADD COLUMN dealership_city text,
ADD COLUMN dealership_state text;