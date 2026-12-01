-- Create table for OTD price scenarios
CREATE TABLE public.otd_scenarios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vehicle_profile_id UUID NOT NULL REFERENCES public.vehicle_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Scenario 1',
  selling_price NUMERIC DEFAULT 0,
  documentation_fee NUMERIC DEFAULT 0,
  trade_in_credit NUMERIC DEFAULT 0,
  sales_tax_rate NUMERIC DEFAULT 0,
  title_registration NUMERIC DEFAULT 0,
  non_taxable_fees NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for dealer add-ons (multiple per scenario)
CREATE TABLE public.otd_dealer_addons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  otd_scenario_id UUID NOT NULL REFERENCES public.otd_scenarios(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Add-on',
  amount NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.otd_scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otd_dealer_addons ENABLE ROW LEVEL SECURITY;

-- RLS policies for otd_scenarios (via vehicle_profiles ownership)
CREATE POLICY "Users can view their own OTD scenarios"
ON public.otd_scenarios FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.vehicle_profiles vp
  WHERE vp.id = otd_scenarios.vehicle_profile_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can create OTD scenarios for their vehicles"
ON public.otd_scenarios FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.vehicle_profiles vp
  WHERE vp.id = otd_scenarios.vehicle_profile_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can update their own OTD scenarios"
ON public.otd_scenarios FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM public.vehicle_profiles vp
  WHERE vp.id = otd_scenarios.vehicle_profile_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can delete their own OTD scenarios"
ON public.otd_scenarios FOR DELETE
USING (EXISTS (
  SELECT 1 FROM public.vehicle_profiles vp
  WHERE vp.id = otd_scenarios.vehicle_profile_id AND vp.user_id = auth.uid()
));

-- RLS policies for otd_dealer_addons (via otd_scenarios -> vehicle_profiles ownership)
CREATE POLICY "Users can view their own dealer addons"
ON public.otd_dealer_addons FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.otd_scenarios os
  JOIN public.vehicle_profiles vp ON vp.id = os.vehicle_profile_id
  WHERE os.id = otd_dealer_addons.otd_scenario_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can create dealer addons for their scenarios"
ON public.otd_dealer_addons FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.otd_scenarios os
  JOIN public.vehicle_profiles vp ON vp.id = os.vehicle_profile_id
  WHERE os.id = otd_dealer_addons.otd_scenario_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can update their own dealer addons"
ON public.otd_dealer_addons FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM public.otd_scenarios os
  JOIN public.vehicle_profiles vp ON vp.id = os.vehicle_profile_id
  WHERE os.id = otd_dealer_addons.otd_scenario_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can delete their own dealer addons"
ON public.otd_dealer_addons FOR DELETE
USING (EXISTS (
  SELECT 1 FROM public.otd_scenarios os
  JOIN public.vehicle_profiles vp ON vp.id = os.vehicle_profile_id
  WHERE os.id = otd_dealer_addons.otd_scenario_id AND vp.user_id = auth.uid()
));

-- Add update triggers
CREATE TRIGGER update_otd_scenarios_updated_at
BEFORE UPDATE ON public.otd_scenarios
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();