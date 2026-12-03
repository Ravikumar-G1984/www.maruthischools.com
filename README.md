# Sri Maruthi Pre Primary School — Full School ERP & Supabase Cloud Sync

## ಒಳಗೊಂಡಿರುವ ಮಾಡ್ಯೂಲ್‌ಗಳು (Included Modules)
1. **Admin Login (`admin` / `maruthi123`)**: ಪೂರ್ಣ ನಿಯಂತ್ರಣ — Admission ಅನುಮೋದನೆ, Student ದಾಖಲಾತಿ, Examination ಅಂಕಗಳು, Report Card ಪ್ರಿಂಟ್, Fees Details, Live Notices ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾವಣೆ.
2. **Teachers Login (`teacher` / `teacher123`)**: Student Admissions, Examination Marks ಎಂಟ್ರಿ ಮತ್ತು Report Card ಜನರೇಷನ್.
3. **Parents Login (Roll No + Registered Mobile, ಉದಾ: `SM01` / `9876543210`)**: ಮಗುವಿನ Examination ಅಂಕಗಳು, Report Card Print/PDF ಮತ್ತು Fees Details (Total, Paid, Balance) ವೀಕ್ಷಣೆ.
4. **Supabase Direct & Server Sync**: ಎಲ್ಲಾ ಡೇಟಾ `school_data` ಟೇಬಲ್‌ನಲ್ಲಿ `select` ಮತ್ತು `upsert` ಮೂಲಕ ಶಾಶ್ವತವಾಗಿ ಸೇವ್ ಆಗುತ್ತದೆ.
