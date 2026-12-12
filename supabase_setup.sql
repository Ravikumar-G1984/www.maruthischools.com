-- Run this SQL in Supabase SQL Editor to enable online auto-save for Sri Maruthi School ERP
CREATE TABLE IF NOT EXISTS public.school_erp_store (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.school_erp_store ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read write for school erp" ON public.school_erp_store;
CREATE POLICY "Allow public read write for school erp"
ON public.school_erp_store
FOR ALL
USING (true)
WITH CHECK (true);
