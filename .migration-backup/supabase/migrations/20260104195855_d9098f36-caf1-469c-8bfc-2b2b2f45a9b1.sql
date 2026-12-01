-- Add loan pre-approval and loan source fields to deals table for Finance acquisition type
ALTER TABLE public.deals
ADD COLUMN loan_preapproval boolean DEFAULT false,
ADD COLUMN loan_source text;