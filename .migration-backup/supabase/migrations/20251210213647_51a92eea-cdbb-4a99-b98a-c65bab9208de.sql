-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create vehicle profiles table
CREATE TABLE public.vehicle_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  condition TEXT CHECK (condition IN ('new', 'pre-owned')),
  acquisition_type TEXT CHECK (acquisition_type IN ('lease', 'finance', 'cash')),
  model_year INTEGER,
  make TEXT,
  model TEXT,
  trim TEXT,
  wants TEXT,
  needs TEXT,
  dealership_name TEXT,
  dealership_address TEXT,
  salesperson_name TEXT,
  salesperson_phone TEXT,
  salesperson_email TEXT,
  trade_in_vehicle TEXT,
  trade_in_value DECIMAL(10,2),
  current_progress INTEGER DEFAULT 1,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.vehicle_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own vehicle profiles" ON public.vehicle_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own vehicle profiles" ON public.vehicle_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own vehicle profiles" ON public.vehicle_profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own vehicle profiles" ON public.vehicle_profiles
  FOR DELETE USING (auth.uid() = user_id);

-- Create budget scenarios table
CREATE TABLE public.budget_scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vehicle_profile_id UUID REFERENCES public.vehicle_profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  monthly_income DECIMAL(10,2),
  max_monthly_payment DECIMAL(10,2),
  max_vehicle_price DECIMAL(10,2),
  down_payment DECIMAL(10,2),
  loan_term_months INTEGER,
  interest_rate DECIMAL(5,2),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.budget_scenarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own budget scenarios" ON public.budget_scenarios
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own budget scenarios" ON public.budget_scenarios
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budget scenarios" ON public.budget_scenarios
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budget scenarios" ON public.budget_scenarios
  FOR DELETE USING (auth.uid() = user_id);

-- Create comparable listings table
CREATE TABLE public.comparable_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_profile_id UUID NOT NULL REFERENCES public.vehicle_profiles(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  title TEXT,
  price DECIMAL(10,2),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.comparable_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view listings for their vehicles" ON public.comparable_listings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.vehicle_profiles vp 
      WHERE vp.id = vehicle_profile_id AND vp.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create listings for their vehicles" ON public.comparable_listings
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.vehicle_profiles vp 
      WHERE vp.id = vehicle_profile_id AND vp.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete listings for their vehicles" ON public.comparable_listings
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.vehicle_profiles vp 
      WHERE vp.id = vehicle_profile_id AND vp.user_id = auth.uid()
    )
  );

-- Create blog posts table (CMS)
CREATE TABLE public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT,
  content TEXT NOT NULL,
  category TEXT,
  tags TEXT[],
  featured_image TEXT,
  published BOOLEAN DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published blog posts" ON public.blog_posts
  FOR SELECT USING (published = true);

-- Create glossary terms table
CREATE TABLE public.glossary_terms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  term TEXT NOT NULL UNIQUE,
  definition TEXT NOT NULL,
  category TEXT,
  related_topics TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.glossary_terms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view glossary terms" ON public.glossary_terms
  FOR SELECT USING (true);

-- Create function for auto-creating profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data ->> 'full_name'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_vehicle_profiles_updated_at
  BEFORE UPDATE ON public.vehicle_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_budget_scenarios_updated_at
  BEFORE UPDATE ON public.budget_scenarios
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();