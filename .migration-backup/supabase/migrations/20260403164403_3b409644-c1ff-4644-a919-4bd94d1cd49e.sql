
-- Create beta_access_tokens table
CREATE TABLE public.beta_access_tokens (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  email TEXT,
  user_id UUID,
  is_active BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  claimed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.beta_access_tokens ENABLE ROW LEVEL SECURITY;

-- Admin policies
CREATE POLICY "Admins can view all beta tokens"
  ON public.beta_access_tokens FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can create beta tokens"
  ON public.beta_access_tokens FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update beta tokens"
  ON public.beta_access_tokens FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete beta tokens"
  ON public.beta_access_tokens FOR DELETE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Users can view their own claimed tokens
CREATE POLICY "Users can view their own beta tokens"
  ON public.beta_access_tokens FOR SELECT
  USING (auth.uid() = user_id);

-- Create function to claim a beta token (security definer to bypass RLS)
CREATE OR REPLACE FUNCTION public.claim_beta_token(_token TEXT, _user_id UUID, _email TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _found BOOLEAN;
BEGIN
  UPDATE beta_access_tokens
  SET user_id = _user_id,
      email = _email,
      claimed_at = now(),
      updated_at = now()
  WHERE token = _token
    AND is_active = true
    AND user_id IS NULL
  RETURNING true INTO _found;
  
  RETURN COALESCE(_found, false);
END;
$$;

-- Create function to check if user has beta access (security definer)
CREATE OR REPLACE FUNCTION public.has_beta_access(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.beta_access_tokens
    WHERE user_id = _user_id
      AND is_active = true
  )
$$;

-- Add trigger for updated_at
CREATE TRIGGER update_beta_access_tokens_updated_at
  BEFORE UPDATE ON public.beta_access_tokens
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
