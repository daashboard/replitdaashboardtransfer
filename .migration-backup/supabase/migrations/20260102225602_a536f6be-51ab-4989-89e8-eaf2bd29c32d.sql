-- Create deals table to store "Build Your Deal" configurations
CREATE TABLE public.deals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vehicle_profile_id UUID NOT NULL REFERENCES public.vehicle_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'My Deal',
  
  -- Linked scenarios
  otd_scenario_id UUID REFERENCES public.otd_scenarios(id) ON DELETE SET NULL,
  budget_scenario_id UUID REFERENCES public.budget_scenarios(id) ON DELETE SET NULL,
  
  -- Trade-in values (snapshot from vehicle profile or custom)
  trade_in_value NUMERIC DEFAULT 0,
  trade_in_vehicle TEXT,
  
  -- Acquisition type
  acquisition_type TEXT NOT NULL DEFAULT 'Finance', -- 'Finance' or 'Lease'
  
  -- Finance inputs
  finance_down_payment NUMERIC DEFAULT 0,
  finance_apr NUMERIC DEFAULT 0,
  finance_term_months INTEGER DEFAULT 60,
  
  -- Lease inputs (only for New condition vehicles)
  lease_capitalized_cost NUMERIC DEFAULT 0,
  lease_residual_value NUMERIC DEFAULT 0,
  lease_money_factor NUMERIC DEFAULT 0,
  lease_term_months INTEGER DEFAULT 36,
  lease_due_at_signing NUMERIC DEFAULT 0,
  
  -- Calculated/cached values
  calculated_monthly_payment NUMERIC,
  calculated_total_cost NUMERIC,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;

-- RLS Policies (via vehicle_profiles ownership)
CREATE POLICY "Users can view their own deals"
ON public.deals
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = deals.vehicle_profile_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can create deals for their vehicles"
ON public.deals
FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = deals.vehicle_profile_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can update their own deals"
ON public.deals
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = deals.vehicle_profile_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can delete their own deals"
ON public.deals
FOR DELETE
USING (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = deals.vehicle_profile_id AND vp.user_id = auth.uid()
));

-- Trigger for updated_at
CREATE TRIGGER update_deals_updated_at
BEFORE UPDATE ON public.deals
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();