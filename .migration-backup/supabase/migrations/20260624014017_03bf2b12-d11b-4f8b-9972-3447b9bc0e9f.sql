
CREATE TABLE public.vehicle_incentive_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  vehicle_profile_id UUID NOT NULL REFERENCES public.vehicle_profiles(id) ON DELETE CASCADE,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  query_label TEXT,
  results JSONB NOT NULL,
  citations JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.vehicle_incentive_snapshots TO authenticated;
GRANT ALL ON public.vehicle_incentive_snapshots TO service_role;

ALTER TABLE public.vehicle_incentive_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own incentive snapshots"
  ON public.vehicle_incentive_snapshots
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_vehicle_incentive_snapshots_profile
  ON public.vehicle_incentive_snapshots(vehicle_profile_id, saved_at DESC);
