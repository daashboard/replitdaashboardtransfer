
-- Create OTD quotes table
CREATE TABLE public.otd_quotes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vehicle_profile_id UUID NOT NULL,
  upload_name TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.otd_quotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own OTD quotes"
ON public.otd_quotes FOR SELECT
USING (EXISTS (SELECT 1 FROM vehicle_profiles vp WHERE vp.id = otd_quotes.vehicle_profile_id AND vp.user_id = auth.uid()));

CREATE POLICY "Users can create OTD quotes for their vehicles"
ON public.otd_quotes FOR INSERT
WITH CHECK (EXISTS (SELECT 1 FROM vehicle_profiles vp WHERE vp.id = otd_quotes.vehicle_profile_id AND vp.user_id = auth.uid()));

CREATE POLICY "Users can update their own OTD quotes"
ON public.otd_quotes FOR UPDATE
USING (EXISTS (SELECT 1 FROM vehicle_profiles vp WHERE vp.id = otd_quotes.vehicle_profile_id AND vp.user_id = auth.uid()));

CREATE POLICY "Users can delete their own OTD quotes"
ON public.otd_quotes FOR DELETE
USING (EXISTS (SELECT 1 FROM vehicle_profiles vp WHERE vp.id = otd_quotes.vehicle_profile_id AND vp.user_id = auth.uid()));

-- Storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('otd-quotes', 'otd-quotes', false);

CREATE POLICY "Users can view their own OTD quote files"
ON storage.objects FOR SELECT
USING (bucket_id = 'otd-quotes' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload their own OTD quote files"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'otd-quotes' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own OTD quote files"
ON storage.objects FOR UPDATE
USING (bucket_id = 'otd-quotes' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own OTD quote files"
ON storage.objects FOR DELETE
USING (bucket_id = 'otd-quotes' AND auth.uid()::text = (storage.foldername(name))[1]);
