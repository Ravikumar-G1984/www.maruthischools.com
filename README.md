# Sri Maruthi Pre Primary School ERP (Frontend + Backend)

## Included Features
1. **Separate Logins (`index.html`)**:
   - Dedicated **Admin Login** (`admin` / `admin123`)
   - Dedicated **Teacher Login** (`teacher` / `teacher123` or `teacher2` / `teacher123`)
   - Dedicated **Student Login** (Student ID such as `202601` / password `202601`)
2. **Admin Control — Show / Hide Permissions**:
   - Admin can toggle **Show / Hide** for any sidebar module for Teachers and Students, plus control whether teachers can edit progress cards or delete records and whether students can view fees/marks.
3. **Live Editable & Formatted Progress Card**:
   - Edit marks (FA-1..4, SA-1..2, Oral), remarks, student details, and attendance live with automatic total, percentage & grade calculation.
   - Format layout live: Report Title, Theme Color, Font Size (`Compact` / `Normal` / `Large`), Show/Hide FA/SA/Oral/Remarks/Signatures, and print/save **A4 Landscape PDF**.
4. **Backend (`backend/server.js` + `backend/supabase_schema.sql`)**:
   - Run `npm start` to run the Node.js backend server (`http://localhost:3000`) with `/api/erp-state` persistence and Supabase cloud sync.
