# Sri Maruthi English Medium Pre Primary School ERP (GitHub + Supabase)

## Included Files
- `index.html` — Complete ERP application (with `sms:+91XXXXXXXXXX?body=...` links, immediate Absent SMS to parent phone, Fees Reminder SMS for selected student only, Admin Control permissions, and Student Age field).
- `supabase_schema.sql` — SQL schema for `public.school_erp_store` and Row Level Security policies.
- `server.js` & `package.json` — Optional local/Node server for file persistence if running locally.

## Quick Setup (GitHub Pages + Supabase)
1. Run `supabase_schema.sql` inside your Supabase SQL Editor and create a public storage bucket named `school-media` if needed.
2. Upload `index.html` to your GitHub repository and enable GitHub Pages.
3. Open `index.html`, log in as Admin, verify Supabase URL & Anon Key in `Cloud & Login Settings`, and save.
