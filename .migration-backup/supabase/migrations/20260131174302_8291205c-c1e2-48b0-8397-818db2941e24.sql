-- Add policy for admins to view all blog posts (including unpublished)
CREATE POLICY "Admins can view all blog posts"
ON public.blog_posts
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));