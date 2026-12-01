-- Create table for credit score documents
CREATE TABLE public.credit_score_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vehicle_profile_id UUID NOT NULL REFERENCES public.vehicle_profiles(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.credit_score_documents ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own credit score documents"
ON public.credit_score_documents
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = credit_score_documents.vehicle_profile_id
  AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can create credit score documents for their vehicles"
ON public.credit_score_documents
FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = credit_score_documents.vehicle_profile_id
  AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can delete their own credit score documents"
ON public.credit_score_documents
FOR DELETE
USING (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = credit_score_documents.vehicle_profile_id
  AND vp.user_id = auth.uid()
));

-- Create storage bucket for credit score documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('credit-score-documents', 'credit-score-documents', true);

-- Storage policies
CREATE POLICY "Users can upload credit score documents"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'credit-score-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view credit score documents"
ON storage.objects
FOR SELECT
USING (bucket_id = 'credit-score-documents');

CREATE POLICY "Users can delete their credit score documents"
ON storage.objects
FOR DELETE
USING (bucket_id = 'credit-score-documents' AND auth.uid()::text = (storage.foldername(name))[1]);