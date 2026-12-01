
ALTER TABLE public.otd_scenarios ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_otd_scenarios_deleted_at ON public.otd_scenarios(deleted_at);

-- Auto-purge function: hard-delete soft-deleted scenarios older than 30 days
CREATE OR REPLACE FUNCTION public.purge_old_deleted_otd_scenarios()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.otd_scenarios
  WHERE deleted_at IS NOT NULL AND deleted_at < now() - INTERVAL '30 days';
$$;

-- Schedule daily purge via pg_cron
CREATE EXTENSION IF NOT EXISTS pg_cron;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'purge_old_deleted_otd_scenarios_daily') THEN
    PERFORM cron.schedule(
      'purge_old_deleted_otd_scenarios_daily',
      '0 3 * * *',
      $cron$ SELECT public.purge_old_deleted_otd_scenarios(); $cron$
    );
  END IF;
END $$;
