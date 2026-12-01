
CREATE TABLE public.credit_score_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 300 AND score <= 850),
  bureau TEXT,
  note TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.credit_score_entries TO authenticated;
GRANT ALL ON public.credit_score_entries TO service_role;

ALTER TABLE public.credit_score_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own credit score entries"
  ON public.credit_score_entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own credit score entries"
  ON public.credit_score_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own credit score entries"
  ON public.credit_score_entries FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own credit score entries"
  ON public.credit_score_entries FOR DELETE
  USING (auth.uid() = user_id);

CREATE TRIGGER update_credit_score_entries_updated_at
  BEFORE UPDATE ON public.credit_score_entries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_credit_score_entries_user_recorded
  ON public.credit_score_entries(user_id, recorded_at DESC);
