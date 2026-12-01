-- Add missing lease fields to deals table
ALTER TABLE public.deals 
ADD COLUMN IF NOT EXISTS lease_acquisition_fee numeric DEFAULT NULL,
ADD COLUMN IF NOT EXISTS lease_cap_cost_reduction numeric DEFAULT NULL,
ADD COLUMN IF NOT EXISTS lease_annual_miles integer DEFAULT NULL,
ADD COLUMN IF NOT EXISTS lease_upfront_miles integer DEFAULT NULL,
ADD COLUMN IF NOT EXISTS lease_upfront_miles_cost numeric DEFAULT NULL;