# Sri Maruthi Pre Primary School ERP — GitHub + Supabase Online Setup (ಕನ್ನಡ ಮಾರ್ಗದರ್ಶಿ)

ಈ ZIP ಒಳಗೆ **Frontend (`frontend/index.html`)**, **Backend (`backend/server.js`, `backend/package.json`)**, ಮತ್ತು **Supabase SQL (`supabase_setup.sql`)** ಫೈಲ್‌ಗಳಿವೆ.

## ಹಂತ 1: Supabase Table ಸಿದ್ಧಪಡಿಸುವುದು
1. [supabase.com](https://supabase.com) ನಲ್ಲಿ ನಿಮ್ಮ Project ಓಪನ್ ಮಾಡಿ.
2. ಎಡಭಾಗದ **SQL Editor** ಗೆ ಹೋಗಿ `supabase_setup.sql` ನಲ್ಲಿರುವ SQL ಕೋಡ್ ಅನ್ನು Paste ಮಾಡಿ **Run** ಒತ್ತಿ.
3. **Project Settings > API** ಯಿಂದ **Project URL** ಮತ್ತು **anon public key** ಕಾಪಿ ಮಾಡಿ.

## ಹಂತ 2: GitHub ನಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ Live ಮಾಡುವುದು
1. GitHub ನಲ್ಲಿ ಹೊಸ Repository ರಚಿಸಿ, ಈ ZIP ನ ಎಲ್ಲಾ ಫೈಲ್‌ಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.
2. Repository ನ **Settings > Pages** ಗೆ ಹೋಗಿ **Branch: main**, **Folder: /frontend** (ಅಥವಾ `/ (root)`) ಆಯ್ಕೆ ಮಾಡಿ **Save** ಒತ್ತಿ.
3. ನಿಮ್ಮ ಲೈವ್ ವೆಬ್‌ಸೈಟ್ URL ಓಪನ್ ಮಾಡಿ `admin` / `admin123` ಲಾಗಿನ್ ಆಗಿ.

## ಹಂತ 3: Supabase ಕನೆಕ್ಟ್ ಮಾಡುವುದು
1. ವೆಬ್‌ಸೈಟ್ ಒಳಗೆ **☁️ Supabase & Login Settings** ಟ್ಯಾಬ್‌ಗೆ ಹೋಗಿ ನಿಮ್ಮ **Supabase URL** ಮತ್ತು **Anon Key** ಹಾಕಿ **Save & Test Supabase Sync** ಒತ್ತಿ.
2. ಇನ್ನುಮುಂದೆ ನೀವು ಮಾಡುವ **Admission**, **Excel Upload**, **Fees Entry & Receipt**, **Admin Confirm**, **Fees Reminder**, **Homework & SMS** ಎಲ್ಲವೂ **Supabase** ನಲ್ಲಿ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಸೇವ್ ಆಗುತ್ತದೆ.
