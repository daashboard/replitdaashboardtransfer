-- Add image_url column to vehicle_profiles
ALTER TABLE public.vehicle_profiles
ADD COLUMN image_url text DEFAULT NULL;

-- Create storage bucket for vehicle images
INSERT INTO storage.buckets (id, name, public)
VALUES ('vehicle-images', 'vehicle-images', true);

-- Allow authenticated users to upload images to their folder
CREATE POLICY "Users can upload vehicle images"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'vehicle-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow authenticated users to update their images
CREATE POLICY "Users can update their vehicle images"
ON storage.objects
FOR UPDATE
USING (
  bucket_id = 'vehicle-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow authenticated users to delete their images
CREATE POLICY "Users can delete their vehicle images"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'vehicle-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow public read access to vehicle images
CREATE POLICY "Vehicle images are publicly accessible"
ON storage.objects
FOR SELECT
USING (bucket_id = 'vehicle-images');