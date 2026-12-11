-- Supabase Dashboard -> SQL Editor -> New Query ಯಲ್ಲಿ ಪೇಸ್ಟ್ ಮಾಡಿ RUN ಒತ್ತಿ
CREATE TABLE IF NOT EXISTS public.students (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  admission_no TEXT UNIQUE NOT NULL,
  student_name TEXT NOT NULL,
  class_name TEXT NOT NULL,
  dob DATE,
  parent_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public students access" ON public.students;

CREATE POLICY "Public students access"
ON public.students
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);
