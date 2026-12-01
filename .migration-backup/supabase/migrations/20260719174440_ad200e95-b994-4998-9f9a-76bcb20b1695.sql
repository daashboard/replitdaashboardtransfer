
CREATE TABLE public.beta_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  applicant_role TEXT,
  use_case TEXT NOT NULL,
  referral_source TEXT,
  works_for_dealership BOOLEAN NOT NULL DEFAULT false,
  works_for_competitor BOOLEAN NOT NULL DEFAULT false,
  competitor_details TEXT,
  nda_agreed BOOLEAN NOT NULL DEFAULT false,
  nda_agreed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending',
  review_notes TEXT,
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  issued_token_id UUID REFERENCES public.beta_access_tokens(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.beta_applications TO authenticated;
GRANT INSERT ON public.beta_applications TO anon;
GRANT ALL ON public.beta_applications TO service_role;

ALTER TABLE public.beta_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a beta application"
  ON public.beta_applications
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    nda_agreed = true
    AND length(trim(name)) > 0
    AND length(trim(email)) > 0
    AND length(trim(use_case)) > 0
  );

CREATE POLICY "Admins can view beta applications"
  ON public.beta_applications
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update beta applications"
  ON public.beta_applications
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete beta applications"
  ON public.beta_applications
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_beta_applications_updated_at
  BEFORE UPDATE ON public.beta_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_beta_applications_status ON public.beta_applications(status);
CREATE INDEX idx_beta_applications_email ON public.beta_applications(email);

CREATE OR REPLACE FUNCTION public.approve_beta_application(
  _application_id UUID,
  _notes TEXT DEFAULT NULL
)
RETURNS TABLE(token TEXT, application_id UUID)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _app RECORD;
  _token TEXT;
  _token_id UUID;
  _chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  _i INT;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  SELECT * INTO _app FROM public.beta_applications WHERE id = _application_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found';
  END IF;

  IF _app.status = 'approved' AND _app.issued_token_id IS NOT NULL THEN
    RETURN QUERY SELECT bat.token, _app.id FROM public.beta_access_tokens bat WHERE bat.id = _app.issued_token_id;
    RETURN;
  END IF;

  _token := 'BETA';
  FOR _i IN 1..4 LOOP
    _token := _token || '-' ||
      substr(_chars, 1 + floor(random()*32)::int, 1) ||
      substr(_chars, 1 + floor(random()*32)::int, 1) ||
      substr(_chars, 1 + floor(random()*32)::int, 1) ||
      substr(_chars, 1 + floor(random()*32)::int, 1);
  END LOOP;

  INSERT INTO public.beta_access_tokens (token, email, notes, is_active)
  VALUES (_token, _app.email, 'Auto-issued from beta application' || COALESCE('. ' || _notes, ''), true)
  RETURNING id INTO _token_id;

  UPDATE public.beta_applications
  SET status = 'approved',
      review_notes = COALESCE(_notes, review_notes),
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      issued_token_id = _token_id,
      updated_at = now()
  WHERE id = _application_id;

  RETURN QUERY SELECT _token, _application_id;
END;
$$;
