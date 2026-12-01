-- Add dealership fields to otd_scenarios
ALTER TABLE public.otd_scenarios
ADD COLUMN dealership_name text,
ADD COLUMN dealership_city text,
ADD COLUMN dealership_state text,
ADD COLUMN is_counter_offer boolean DEFAULT false;