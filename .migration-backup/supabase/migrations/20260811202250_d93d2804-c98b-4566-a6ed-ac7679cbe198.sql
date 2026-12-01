CREATE TABLE public.showcase_screenshots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  caption TEXT,
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT ON public.showcase_screenshots TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.showcase_screenshots TO authenticated;
GRANT ALL ON public.showcase_screenshots TO service_role;

ALTER TABLE public.showcase_screenshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active showcase screenshots"
  ON public.showcase_screenshots FOR SELECT
  USING (is_active = true OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert showcase screenshots"
  ON public.showcase_screenshots FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update showcase screenshots"
  ON public.showcase_screenshots FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete showcase screenshots"
  ON public.showcase_screenshots FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_showcase_screenshots_updated_at
  BEFORE UPDATE ON public.showcase_screenshots
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.showcase_screenshots (title, caption, image_url, sort_order) VALUES
  ('Quick Access', 'Every tool one tap away', '/__l5e/assets-v1/5dd905d8-70d8-49ce-83fd-5c75b45af10b/showcase-IMG_9613.jpg', 0),
  ('Your Daashboard', 'Ignition Index, vehicles, and budgets', '/__l5e/assets-v1/9b376f71-3241-4277-bf90-1e9947de93b5/showcase-IMG_9614.jpg', 1),
  ('Vehicle Profile', 'Specs, stock number, and photos', '/__l5e/assets-v1/7c06d3d7-345e-4c6b-b7ac-bf610b3ae5e0/showcase-IMG_9615.jpg', 2),
  ('Out-the-Door Math', 'Every fee, line by line', '/__l5e/assets-v1/a2d36bea-c782-4a23-9472-86ec1497e015/showcase-IMG_9616.jpg', 3);