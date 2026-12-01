-- Add stock_number and vin columns to vehicle_profiles table
ALTER TABLE public.vehicle_profiles 
ADD COLUMN stock_number text,
ADD COLUMN vin text;