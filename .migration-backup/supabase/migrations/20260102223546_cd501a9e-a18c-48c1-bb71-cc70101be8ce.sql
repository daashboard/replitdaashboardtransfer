-- Create table for pre-approval documents
CREATE TABLE public.preapproval_documents (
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
ALTER TABLE public.preapproval_documents ENABLE ROW LEVEL SECURITY;

-- RLS policies - access through vehicle profile ownership
CREATE POLICY "Users can view their own preapproval documents"
ON public.preapproval_documents
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = preapproval_documents.vehicle_profile_id
  AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can create preapproval documents for their vehicles"
ON public.preapproval_documents
FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = preapproval_documents.vehicle_profile_id
  AND vp.user_id = auth.uid()
));

CREATE POLICY "Users can delete their own preapproval documents"
ON public.preapproval_documents
FOR DELETE
USING (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = preapproval_documents.vehicle_profile_id
  AND vp.user_id = auth.uid()
));

-- Create storage bucket for preapproval documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('preapproval-documents', 'preapproval-documents', true);

-- Storage policies
CREATE POLICY "Users can upload preapproval documents"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'preapproval-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own preapproval documents"
ON storage.objects
FOR SELECT
USING (bucket_id = 'preapproval-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own preapproval documents"
ON storage.objects
FOR DELETE
USING (bucket_id = 'preapproval-documents' AND auth.uid()::text = (storage.foldername(name))[1]);