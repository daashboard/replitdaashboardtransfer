ALTER TABLE public.deals ADD COLUMN IF NOT EXISTS finance_amount NUMERIC DEFAULT 0;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.deals TO authenticated;
GRANT ALL ON public.deals TO service_role;