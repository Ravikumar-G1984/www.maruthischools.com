# Sri Maruthi Pre Primary School — Website, Cloud ERP & Progress Card Server

## Folder Structure
- `package.json` — Node.js server dependencies (`express`, `cors`)
- `server.js` — Backend server with persistent JSON storage (`school_database.json`) & `/api/sync` endpoint
- `public/index.html` — Full frontend website, 9-module School ERP, Progress Card generator (PDF & Print), Signature upload, Show/Hide controls, and Google Sheets live sync

## Deploy on Render / Server
1. Upload this folder to GitHub.
2. Create a Web Service on Render:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
