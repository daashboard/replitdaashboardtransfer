
-- Create table for TikTok foundation videos
CREATE TABLE public.foundation_videos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tiktok_url TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.foundation_videos ENABLE ROW LEVEL SECURITY;

-- Public read access (everyone can view videos)
CREATE POLICY "Anyone can view foundation videos"
ON public.foundation_videos
FOR SELECT
USING (true);

-- Only admins can insert
CREATE POLICY "Admins can insert foundation videos"
ON public.foundation_videos
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role = 'admin'
  )
);

-- Only admins can update
CREATE POLICY "Admins can update foundation videos"
ON public.foundation_videos
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role = 'admin'
  )
);

-- Only admins can delete
CREATE POLICY "Admins can delete foundation videos"
ON public.foundation_videos
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role = 'admin'
  )
);

-- Trigger for updated_at
CREATE TRIGGER update_foundation_videos_updated_at
BEFORE UPDATE ON public.foundation_videos
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
