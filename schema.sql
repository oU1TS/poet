-- ============================================================================
-- UITS Poets Society - Supabase Schema for Bulletin Board & Multi-Author CMS
-- Run this in your Supabase SQL Editor if hosting with central Supabase persistence.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.poets_bulletin_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cadence TEXT NOT NULL CHECK (cadence IN ('weekly', 'monthly', 'semester')),
    issue_slug TEXT NOT NULL,
    issue_title TEXT NOT NULL,
    period_label TEXT NOT NULL,
    issue_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    author_name TEXT NOT NULL,
    author_email TEXT,
    author_student_id TEXT,
    author_department TEXT,
    entry_title TEXT NOT NULL,
    content TEXT NOT NULL,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_poets_bulletin_cadence_date
    ON public.poets_bulletin_entries(cadence, issue_date DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_poets_bulletin_issue_slug
    ON public.poets_bulletin_entries(issue_slug);

CREATE INDEX IF NOT EXISTS idx_poets_bulletin_user_id
    ON public.poets_bulletin_entries(user_id);

ALTER TABLE public.poets_bulletin_entries ENABLE ROW LEVEL SECURITY;

-- Public visitors can read all published bulletin entries
DROP POLICY IF EXISTS "Public can view poets bulletin entries" ON public.poets_bulletin_entries;
CREATE POLICY "Public can view poets bulletin entries" ON public.poets_bulletin_entries
    FOR SELECT
    USING (true);

-- Authenticated users can insert their own entries (stacking onto any bulletin issue)
DROP POLICY IF EXISTS "Authenticated users can insert own bulletin entries" ON public.poets_bulletin_entries;
CREATE POLICY "Authenticated users can insert own bulletin entries" ON public.poets_bulletin_entries
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- Authors can update their own entries; Event staff can update any entry
DROP POLICY IF EXISTS "Authors and staff can update bulletin entries" ON public.poets_bulletin_entries;
CREATE POLICY "Authors and staff can update bulletin entries" ON public.poets_bulletin_entries
    FOR UPDATE TO authenticated
    USING (
        auth.uid() = user_id
        OR (
            EXISTS (
                SELECT 1 FROM public.event_roles
                WHERE user_id = auth.uid() AND role IN ('admin', 'mod')
            )
        )
    )
    WITH CHECK (
        auth.uid() = user_id
        OR (
            EXISTS (
                SELECT 1 FROM public.event_roles
                WHERE user_id = auth.uid() AND role IN ('admin', 'mod')
            )
        )
    );

-- Authors can delete their own entries; Event staff can delete any entry
DROP POLICY IF EXISTS "Authors and staff can delete bulletin entries" ON public.poets_bulletin_entries;
CREATE POLICY "Authors and staff can delete bulletin entries" ON public.poets_bulletin_entries
    FOR DELETE TO authenticated
    USING (
        auth.uid() = user_id
        OR (
            EXISTS (
                SELECT 1 FROM public.event_roles
                WHERE user_id = auth.uid() AND role IN ('admin', 'mod')
            )
        )
    );
