CREATE TABLE public.apr_rebate_evaluations (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  price numeric NOT NULL DEFAULT 0,
  down_payment numeric NOT NULL DEFAULT 0,
  term_months integer NOT NULL DEFAULT 72,
  tax_rate numeric NOT NULL DEFAULT 0,
  tax_before_rebate boolean NOT NULL DEFAULT true,
  option_a_label text NOT NULL DEFAULT 'Option A',
  option_a_rebate numeric NOT NULL DEFAULT 0,
  option_a_apr numeric NOT NULL DEFAULT 0,
  option_b_label text NOT NULL DEFAULT 'Option B',
  option_b_rebate numeric NOT NULL DEFAULT 0,
  option_b_apr numeric NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.apr_rebate_evaluations TO authenticated;
GRANT ALL ON public.apr_rebate_evaluations TO service_role;

ALTER TABLE public.apr_rebate_evaluations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own evaluations"
  ON public.apr_rebate_evaluations FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own evaluations"
  ON public.apr_rebate_evaluations FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own evaluations"
  ON public.apr_rebate_evaluations FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own evaluations"
  ON public.apr_rebate_evaluations FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE TRIGGER update_apr_rebate_evaluations_updated_at
  BEFORE UPDATE ON public.apr_rebate_evaluations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_apr_rebate_evaluations_user ON public.apr_rebate_evaluations(user_id, created_at DESC);