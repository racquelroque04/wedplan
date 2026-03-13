-- WedPlan Database Schema
-- Run this in Supabase SQL Editor

-- ============================================================
-- RLS Helper: SECURITY DEFINER function to check wedding membership
-- Bypasses RLS so policies never cause circular references.
-- Supports owner, partner, and coordinator roles.
-- ============================================================

CREATE OR REPLACE FUNCTION public.is_wedding_member(w_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.wedding_members
    WHERE wedding_id = w_id AND user_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_wedding_admin(w_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.wedding_members
    WHERE wedding_id = w_id AND user_id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public;

-- ============================================================
-- Profiles table (extends auth.users)
-- ============================================================

CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NULL)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- Weddings table
-- ============================================================

CREATE TABLE weddings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  wedding_date DATE NOT NULL,
  location TEXT,
  budget NUMERIC,
  slug TEXT UNIQUE NOT NULL,
  theme TEXT,
  owner_id UUID REFERENCES auth.users(id) NOT NULL,
  is_premium BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE weddings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their weddings"
  ON weddings FOR SELECT
  USING (owner_id = auth.uid() OR public.is_wedding_member(id));

CREATE POLICY "Users can create weddings"
  ON weddings FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Admins can update their weddings"
  ON weddings FOR UPDATE
  USING (owner_id = auth.uid() OR public.is_wedding_admin(id));

-- ============================================================
-- Wedding members table
-- ============================================================

CREATE TABLE wedding_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'partner', 'coordinator')),
  UNIQUE(wedding_id, user_id)
);

ALTER TABLE wedding_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their wedding memberships"
  ON wedding_members FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage wedding members"
  ON wedding_members FOR ALL
  USING (
    public.is_wedding_admin(wedding_id)
    OR wedding_id IN (SELECT id FROM weddings WHERE owner_id = auth.uid())
  );

CREATE POLICY "Users can insert their own membership"
  ON wedding_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- Guests table
-- ============================================================

CREATE TABLE guests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('bride', 'groom')),
  rsvp_status TEXT NOT NULL DEFAULT 'pending' CHECK (rsvp_status IN ('pending', 'confirmed', 'declined')),
  plus_one BOOLEAN DEFAULT FALSE,
  plus_one_name TEXT,
  meal_preference TEXT,
  table_number TEXT,
  phone TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE guests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their wedding guests"
  ON guests FOR ALL
  USING (public.is_wedding_member(wedding_id));

-- ============================================================
-- Suppliers table
-- ============================================================

CREATE TABLE suppliers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  contact_person TEXT,
  phone TEXT,
  price NUMERIC,
  downpayment NUMERIC,
  balance NUMERIC,
  status TEXT NOT NULL DEFAULT 'contacted' CHECK (status IN ('contacted', 'booked', 'confirmed', 'paid')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their wedding suppliers"
  ON suppliers FOR ALL
  USING (public.is_wedding_member(wedding_id));

-- ============================================================
-- Budget items table
-- ============================================================

CREATE TABLE budget_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE NOT NULL,
  category TEXT NOT NULL,
  planned_amount NUMERIC NOT NULL DEFAULT 0,
  actual_amount NUMERIC NOT NULL DEFAULT 0,
  notes TEXT
);

ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their wedding budget"
  ON budget_items FOR ALL
  USING (public.is_wedding_member(wedding_id));

-- ============================================================
-- Tasks table
-- ============================================================

CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
  assigned_to TEXT,
  is_auto_generated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their wedding tasks"
  ON tasks FOR ALL
  USING (public.is_wedding_member(wedding_id));

-- ============================================================
-- Files table
-- ============================================================

CREATE TABLE files (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  type TEXT,
  linked_entity_type TEXT DEFAULT 'general' CHECK (linked_entity_type IN ('supplier', 'general')),
  linked_entity_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their wedding files"
  ON files FOR ALL
  USING (public.is_wedding_member(wedding_id));

-- ============================================================
-- Audit logs table
-- ============================================================

CREATE TABLE audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their wedding audit logs"
  ON audit_logs FOR SELECT
  USING (public.is_wedding_member(wedding_id));

CREATE POLICY "System can insert audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (public.is_wedding_member(wedding_id));

-- ============================================================
-- Storage bucket for wedding files
-- ============================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('files', 'files', false)
ON CONFLICT DO NOTHING;

CREATE POLICY "Users can upload wedding files"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'files'
    AND array_length(storage.foldername(name), 1) > 0
    AND public.is_wedding_member(
      ((storage.foldername(name))[1])::uuid
    )
  );

CREATE POLICY "Users can view wedding files"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'files'
    AND array_length(storage.foldername(name), 1) > 0
    AND public.is_wedding_member(
      ((storage.foldername(name))[1])::uuid
    )
  );

CREATE POLICY "Users can delete wedding files"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'files'
    AND array_length(storage.foldername(name), 1) > 0
    AND public.is_wedding_member(
      ((storage.foldername(name))[1])::uuid
    )
  );
