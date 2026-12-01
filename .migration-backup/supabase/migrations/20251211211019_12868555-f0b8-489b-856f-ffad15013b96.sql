-- Add valuation source notes field to vehicle_profiles
ALTER TABLE public.vehicle_profiles
ADD COLUMN trade_in_valuation_notes text;