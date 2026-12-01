
-- Create dealerships table
CREATE TABLE public.dealerships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  state TEXT,
  salesperson_name TEXT,
  salesperson_phone TEXT,
  salesperson_email TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.dealerships ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own dealerships"
  ON public.dealerships FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own dealerships"
  ON public.dealerships FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own dealerships"
  ON public.dealerships FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own dealerships"
  ON public.dealerships FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_dealerships_updated_at
  BEFORE UPDATE ON public.dealerships
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add dealership_id to vehicle_profiles
ALTER TABLE public.vehicle_profiles
  ADD COLUMN dealership_id UUID REFERENCES public.dealerships(id) ON DELETE SET NULL;
