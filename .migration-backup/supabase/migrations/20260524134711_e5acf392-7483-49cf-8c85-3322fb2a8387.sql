
-- Fix: Privilege escalation on user_roles — replace ALL policy with explicit per-command policies that include WITH CHECK on INSERT
DROP POLICY IF EXISTS "Only admins can manage roles" ON public.user_roles;

CREATE POLICY "Admins can insert roles"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update roles"
ON public.user_roles
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete roles"
ON public.user_roles
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can view all roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Fix: Add UPDATE storage policies for private document buckets, scoped to owning user
CREATE POLICY "Users can update their own credit score documents in storage"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'credit-score-documents' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'credit-score-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can update their own preapproval documents in storage"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'preapproval-documents' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'preapproval-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Fix: Revoke EXECUTE on trigger-only SECURITY DEFINER function from public roles
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
