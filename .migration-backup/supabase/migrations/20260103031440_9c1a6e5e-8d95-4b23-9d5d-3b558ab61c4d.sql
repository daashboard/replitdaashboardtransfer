-- Add separate title and registration columns
ALTER TABLE public.otd_scenarios 
ADD COLUMN title_fee numeric DEFAULT 0,
ADD COLUMN registration_fee numeric DEFAULT 0;

-- Migrate existing data: split title_registration evenly or put it all in title_fee
UPDATE public.otd_scenarios 
SET title_fee = title_registration, registration_fee = 0
WHERE title_registration IS NOT NULL AND title_registration > 0;

-- Create other fees table similar to dealer addons
CREATE TABLE public.otd_other_fees (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  otd_scenario_id uuid NOT NULL REFERENCES public.otd_scenarios(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Fee',
  amount numeric DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.otd_other_fees ENABLE ROW LEVEL SECURITY;

-- RLS policies for other fees (same pattern as dealer addons)
CREATE POLICY "Users can view their own other fees" 
ON public.otd_other_fees 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM otd_scenarios os
  JOIN vehicle_profiles vp ON vp.id = os.vehicle_profile_id
  WHERE os.id = otd_other_fees.otd_scenario_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can create other fees for their scenarios" 
ON public.otd_other_fees 
FOR INSERT 
WITH CHECK (EXISTS (
  SELECT 1 FROM otd_scenarios os
  JOIN vehicle_profiles vp ON vp.id = os.vehicle_profile_id
  WHERE os.id = otd_other_fees.otd_scenario_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can update their own other fees" 
ON public.otd_other_fees 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM otd_scenarios os
  JOIN vehicle_profiles vp ON vp.id = os.vehicle_profile_id
  WHERE os.id = otd_other_fees.otd_scenario_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can delete their own other fees" 
ON public.otd_other_fees 
FOR DELETE 
USING (EXISTS (
  SELECT 1 FROM otd_scenarios os
  JOIN vehicle_profiles vp ON vp.id = os.vehicle_profile_id
  WHERE os.id = otd_other_fees.otd_scenario_id AND vp.user_id = auth.uid()
));