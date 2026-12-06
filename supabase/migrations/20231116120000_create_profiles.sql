-- Migration: create profiles table with RLS and trigger
-- Date: 2023-11-16
-- This migration creates the `profiles` table, enables row level security,
-- adds a SELECT policy for owners only, and sets up an automatic profile
-- creation trigger on new auth.users rows.

CREATE TABLE public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name text NOT NULL,
    role text NOT NULL DEFAULT 'user',
    status text NOT NULL DEFAULT 'active',
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- SELECT policy: users can only read their own profile
CREATE POLICY "select_own_profile"
    ON public.profiles
    FOR SELECT
    USING (auth.uid() = id);

-- No INSERT/UPDATE/DELETE policies (default deny)

-- Trigger function to create a profile automatically when a new auth user is created
CREATE OR REPLACE FUNCTION public.create_profile_trigger()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name)
    VALUES (NEW.id, COALESCE(NEW.full_name, ''));
    RETURN NEW;
END;
$$;

-- Attach trigger to auth.users table
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.create_profile_trigger();
