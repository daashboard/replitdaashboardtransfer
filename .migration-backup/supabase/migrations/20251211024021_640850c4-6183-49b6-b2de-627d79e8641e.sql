-- Add UPDATE policy for comparable_listings matching the existing pattern
CREATE POLICY "Users can update listings for their vehicles"
ON public.comparable_listings
FOR UPDATE
USING (EXISTS (
  SELECT 1
  FROM vehicle_profiles vp
  WHERE vp.id = comparable_listings.vehicle_profile_id
    AND vp.user_id = auth.uid()
));