
CREATE TABLE public.dealer_sentiment_cache (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vehicle_profile_id UUID NOT NULL REFERENCES public.vehicle_profiles(id) ON DELETE CASCADE,
  dealership_name TEXT NOT NULL,
  dealership_location TEXT,
  overall_rating NUMERIC,
  google_rating NUMERIC,
  cars_com_rating NUMERIC,
  autotrader_rating NUMERIC,
  edmunds_rating NUMERIC,
  caredge_rating NUMERIC,
  positive_reviews JSONB DEFAULT '[]'::jsonb,
  negative_reviews JSONB DEFAULT '[]'::jsonb,
  raw_response TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.dealer_sentiment_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view sentiment for their vehicles" ON public.dealer_sentiment_cache
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM vehicle_profiles vp WHERE vp.id = dealer_sentiment_cache.vehicle_profile_id AND vp.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert sentiment for their vehicles" ON public.dealer_sentiment_cache
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM vehicle_profiles vp WHERE vp.id = dealer_sentiment_cache.vehicle_profile_id AND vp.user_id = auth.uid()
  ));

CREATE POLICY "Users can update sentiment for their vehicles" ON public.dealer_sentiment_cache
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM vehicle_profiles vp WHERE vp.id = dealer_sentiment_cache.vehicle_profile_id AND vp.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete sentiment for their vehicles" ON public.dealer_sentiment_cache
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM vehicle_profiles vp WHERE vp.id = dealer_sentiment_cache.vehicle_profile_id AND vp.user_id = auth.uid()
  ));
