
-- Add tracking toggle to vehicle_profiles
ALTER TABLE public.vehicle_profiles ADD COLUMN vin_tracking_enabled boolean NOT NULL DEFAULT false;

-- Create VIN price captures table
CREATE TABLE public.vin_price_captures (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vehicle_profile_id uuid NOT NULL REFERENCES public.vehicle_profiles(id) ON DELETE CASCADE,
  vin text NOT NULL,
  listing_url text,
  msrp numeric,
  rebates_total numeric,
  discounts_total numeric,
  selling_price numeric,
  disclaimer_text text,
  price_breakdown jsonb DEFAULT '{}'::jsonb,
  is_listed boolean NOT NULL DEFAULT true,
  captured_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.vin_price_captures ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own VIN captures"
ON public.vin_price_captures FOR SELECT
USING (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = vin_price_captures.vehicle_profile_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can create VIN captures for their vehicles"
ON public.vin_price_captures FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = vin_price_captures.vehicle_profile_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can update their own VIN captures"
ON public.vin_price_captures FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = vin_price_captures.vehicle_profile_id AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can delete their own VIN captures"
ON public.vin_price_captures FOR DELETE
USING (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = vin_price_captures.vehicle_profile_id AND vp.user_id = auth.uid()
));

-- Service role needs access for the scheduled edge function
CREATE POLICY "Service role can manage all VIN captures"
ON public.vin_price_captures FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Index for efficient lookups
CREATE INDEX idx_vin_price_captures_vehicle_profile ON public.vin_price_captures(vehicle_profile_id);
CREATE INDEX idx_vin_price_captures_captured_at ON public.vin_price_captures(captured_at);
