-- Make sensitive buckets private
UPDATE storage.buckets
SET public = FALSE
WHERE id IN ('preapproval-documents', 'credit-score-documents', 'vehicle-images');

-- Convert previously-stored public URLs to storage paths for compatibility with signed URLs
UPDATE public.preapproval_documents
SET file_url = split_part(file_url, '/preapproval-documents/', 2)
WHERE file_url LIKE '%/preapproval-documents/%';

UPDATE public.credit_score_documents
SET file_url = split_part(file_url, '/credit-score-documents/', 2)
WHERE file_url LIKE '%/credit-score-documents/%';

UPDATE public.vehicle_profiles
SET image_url = split_part(image_url, '/vehicle-images/', 2)
WHERE image_url LIKE '%/vehicle-images/%';

-- Drop existing storage policies (RLS policies are OR-ed, so permissive ones must be removed)
DROP POLICY IF EXISTS "Users can upload preapproval documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own preapproval documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own preapproval documents" ON storage.objects;

DROP POLICY IF EXISTS "Users can upload credit score documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can view credit score documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their credit score documents" ON storage.objects;

DROP POLICY IF EXISTS "Users can upload vehicle images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their vehicle images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their vehicle images" ON storage.objects;
DROP POLICY IF EXISTS "Vehicle images are publicly accessible" ON storage.objects;

-- Re-create restrictive policies (owner-only) and require authenticated users

-- preapproval-documents
CREATE POLICY "Users can upload preapproval documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'preapproval-documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own preapproval documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'preapproval-documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own preapproval documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'preapproval-documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- credit-score-documents
CREATE POLICY "Users can upload credit score documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'credit-score-documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own credit score documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'credit-score-documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own credit score documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'credit-score-documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- vehicle-images
CREATE POLICY "Users can upload vehicle images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'vehicle-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their vehicle images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'vehicle-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their vehicle images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'vehicle-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own vehicle images"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'vehicle-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
