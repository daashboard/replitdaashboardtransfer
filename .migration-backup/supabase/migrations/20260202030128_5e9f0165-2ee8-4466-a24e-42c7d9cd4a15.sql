-- Add UPDATE policies for preapproval_documents and credit_score_documents tables

-- For preapproval_documents
CREATE POLICY "Users can update their own preapproval documents"
ON public.preapproval_documents
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = preapproval_documents.vehicle_profile_id
  AND vp.user_id = auth.uid()
));

-- For credit_score_documents  
CREATE POLICY "Users can update their own credit score documents"
ON public.credit_score_documents
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM vehicle_profiles vp
  WHERE vp.id = credit_score_documents.vehicle_profile_id
  AND vp.user_id = auth.uid()
));