-- Add vehicle_type column to deals table
ALTER TABLE public.deals 
ADD COLUMN vehicle_type text DEFAULT 'new';

-- Add check constraint for valid values
ALTER TABLE public.deals 
ADD CONSTRAINT deals_vehicle_type_check 
CHECK (vehicle_type IN ('new', 'pre-owned'));