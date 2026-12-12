# Sri Maruthi Pre Primary School ERP (Frontend + Backend)

## Contents
- `index.html`: Complete browser-ready ERP with:
  - Home Page with Campus Photo & Logo Settings (upload/change Home Photo & School Logo)
  - Student Admission, Photo, Edit & Delete + Excel Bulk Upload
  - Staff Management with Staff Photo Adding, Edit & Delete
  - Student Attendance & Student Report
  - Annual Progress Report (FA-1 to FA-4 & SA-1, SA-2 with Oral Marks, Attendance, Headmistress, Teacher & Parent Signatures, Auto-Generate & A4 Landscape Full-Size Print/PDF)
  - School Fees, Van Fees, Salary, Rent & Other Expenses Entry, Editing & Deleting + Receipt & Admin Confirmation
  - Fees Reminders & Parent SMS
  - Homework & Text SMS
  - Supabase Cloud Sync + Optional Node Backend Backup
- `backend/supabase_schema.sql`: Run in Supabase SQL Editor to create `school_erp_store` table.
- `backend/server.js`: Lightweight Node.js backend (`npm start`) serving `index.html` and `/api/erp-state`.
