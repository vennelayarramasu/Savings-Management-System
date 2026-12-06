-- Migration: Complete SRS Schema for Savings Management System
-- Date: 2026-11-16
-- Implements Users/Profiles, Transactions, Savings_Goals, Categories, System_Settings

-- 1. Profiles / Users Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name text NOT NULL,
    role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deactivated')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    category_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category_name text NOT NULL UNIQUE,
    category_type text NOT NULL CHECK (category_type IN ('deposit', 'withdrawal', 'both')),
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Seed Categories
INSERT INTO public.categories (category_name, category_type) VALUES
    ('Salary', 'deposit'),
    ('Business', 'deposit'),
    ('Investment', 'deposit'),
    ('Bonus', 'deposit'),
    ('Gift', 'deposit'),
    ('Freelance', 'deposit'),
    ('Other Deposit', 'deposit'),
    ('Housing & Rent', 'withdrawal'),
    ('Food & Dining', 'withdrawal'),
    ('Utilities & Bills', 'withdrawal'),
    ('Shopping', 'withdrawal'),
    ('Entertainment', 'withdrawal'),
    ('Health & Medical', 'withdrawal'),
    ('Transportation', 'withdrawal'),
    ('Education', 'withdrawal'),
    ('Other Withdrawal', 'withdrawal')
ON CONFLICT (category_name) DO NOTHING;

-- 3. Transactions Table
CREATE TABLE IF NOT EXISTS public.transactions (
    transaction_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type text NOT NULL CHECK (type IN ('deposit', 'withdrawal')),
    amount numeric(12, 2) NOT NULL CHECK (amount > 0),
    category text NOT NULL,
    transaction_date date NOT NULL DEFAULT CURRENT_DATE,
    description text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Savings Goals Table
CREATE TABLE IF NOT EXISTS public.savings_goals (
    goal_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    goal_name text NOT NULL,
    target_amount numeric(12, 2) NOT NULL CHECK (target_amount > 0),
    current_amount numeric(12, 2) NOT NULL DEFAULT 0 CHECK (current_amount >= 0),
    target_date date,
    status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'cancelled')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- 5. System Settings Table
CREATE TABLE IF NOT EXISTS public.system_settings (
    setting_key text PRIMARY KEY,
    setting_value jsonb NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.system_settings (setting_key, setting_value) VALUES
    ('currency', '"₹"'),
    ('system_status', '"active"'),
    ('allow_registrations', 'true')
ON CONFLICT (setting_key) DO NOTHING;

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Profiles
CREATE POLICY "profiles_select_policy" ON public.profiles
    FOR SELECT USING (auth.uid() = id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "profiles_update_policy" ON public.profiles
    FOR UPDATE USING (auth.uid() = id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- RLS Policies for Categories
CREATE POLICY "categories_select_policy" ON public.categories
    FOR SELECT USING (true);

CREATE POLICY "categories_admin_policy" ON public.categories
    FOR ALL USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- RLS Policies for Transactions
CREATE POLICY "transactions_select_policy" ON public.transactions
    FOR SELECT USING (auth.uid() = user_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "transactions_insert_policy" ON public.transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "transactions_update_policy" ON public.transactions
    FOR UPDATE USING (auth.uid() = user_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "transactions_delete_policy" ON public.transactions
    FOR DELETE USING (auth.uid() = user_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- RLS Policies for Savings Goals
CREATE POLICY "savings_goals_select_policy" ON public.savings_goals
    FOR SELECT USING (auth.uid() = user_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "savings_goals_insert_policy" ON public.savings_goals
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "savings_goals_update_policy" ON public.savings_goals
    FOR UPDATE USING (auth.uid() = user_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "savings_goals_delete_policy" ON public.savings_goals
    FOR DELETE USING (auth.uid() = user_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- Trigger to create profile when auth.user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, role, status)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
        COALESCE(NEW.raw_user_meta_data->>'role', 'user'),
        'active'
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
