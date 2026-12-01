-- Add MSRP field to otd_scenarios
ALTER TABLE public.otd_scenarios ADD COLUMN msrp numeric DEFAULT NULL;

-- Create table for dealer discounts
CREATE TABLE public.otd_dealer_discounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  otd_scenario_id UUID NOT NULL REFERENCES public.otd_scenarios(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Discount',
  amount NUMERIC DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for rebates
CREATE TABLE public.otd_rebates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  otd_scenario_id UUID NOT NULL REFERENCES public.otd_scenarios(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Rebate',
  amount NUMERIC DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.otd_dealer_discounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otd_rebates ENABLE ROW LEVEL SECURITY;

-- RLS policies for dealer discounts (via scenario ownership)
CREATE POLICY "Users can view dealer discounts for their scenarios"
ON public.otd_dealer_discounts
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.otd_scenarios s
    JOIN public.vehicle_profiles v ON s.vehicle_profile_id = v.id
    WHERE s.id = otd_scenario_id AND v.user_id = auth.uid()
  )
);

CREATE POLICY "Users can insert dealer discounts for their scenarios"
ON public.otd_dealer_discounts
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.otd_scenarios s
    JOIN public.vehicle_profiles v ON s.vehicle_profile_id = v.id
    WHERE s.id = otd_scenario_id AND v.user_id = auth.uid()
  )
);

CREATE POLICY "Users can update dealer discounts for their scenarios"
ON public.otd_dealer_discounts
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.otd_scenarios s
    JOIN public.vehicle_profiles v ON s.vehicle_profile_id = v.id
    WHERE s.id = otd_scenario_id AND v.user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete dealer discounts for their scenarios"
ON public.otd_dealer_discounts
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.otd_scenarios s
    JOIN public.vehicle_profiles v ON s.vehicle_profile_id = v.id
    WHERE s.id = otd_scenario_id AND v.user_id = auth.uid()
  )
);

-- RLS policies for rebates (via scenario ownership)
CREATE POLICY "Users can view rebates for their scenarios"
ON public.otd_rebates
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.otd_scenarios s
    JOIN public.vehicle_profiles v ON s.vehicle_profile_id = v.id
    WHERE s.id = otd_scenario_id AND v.user_id = auth.uid()
  )
);

CREATE POLICY "Users can insert rebates for their scenarios"
ON public.otd_rebates
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.otd_scenarios s
    JOIN public.vehicle_profiles v ON s.vehicle_profile_id = v.id
    WHERE s.id = otd_scenario_id AND v.user_id = auth.uid()
  )
);

CREATE POLICY "Users can update rebates for their scenarios"
ON public.otd_rebates
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.otd_scenarios s
    JOIN public.vehicle_profiles v ON s.vehicle_profile_id = v.id
    WHERE s.id = otd_scenario_id AND v.user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete rebates for their scenarios"
ON public.otd_rebates
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.otd_scenarios s
    JOIN public.vehicle_profiles v ON s.vehicle_profile_id = v.id
    WHERE s.id = otd_scenario_id AND v.user_id = auth.uid()
  )
);