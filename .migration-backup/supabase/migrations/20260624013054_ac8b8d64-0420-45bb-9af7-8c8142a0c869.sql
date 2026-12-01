
CREATE TABLE public.vehicle_incentive_searches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  vehicle_profile_id UUID NOT NULL REFERENCES public.vehicle_profiles(id) ON DELETE CASCADE,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  query_label TEXT,
  results JSONB NOT NULL,
  citations JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (vehicle_profile_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.vehicle_incentive_searches TO authenticated;
GRANT ALL ON public.vehicle_incentive_searches TO service_role;

ALTER TABLE public.vehicle_incentive_searches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own incentive searches"
ON public.vehicle_incentive_searches
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_vehicle_incentive_searches_updated_at
BEFORE UPDATE ON public.vehicle_incentive_searches
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
