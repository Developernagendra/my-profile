# Production Deployment Guide

Architecture:
- **Frontend:** Vercel (`frontend/`)
- **Backend:** Render (`backend/`)
- **Database:** MongoDB Atlas
- **Media Storage:** Cloudinary
- **Email:** SMTP via Nodemailer

---

## 1. MongoDB Atlas Setup
1. Create a free M0 cluster in MongoDB Atlas.
2. Add a database user with a strong password.
3. Under **Network Access**, allow connections from Render (`0.0.0.0/0` or Render's outbound IPs).
4. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/nagendra_portfolio?retryWrites=true&w=majority
   ```

## 2. Cloudinary Setup
1. Create a Cloudinary account.
2. From the dashboard, copy:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
3. Keep all secrets strictly in **Render** environment variables — never add them to Vercel/frontend code.

## 3. Backend Deployment (Render)
1. Push this repository to GitHub.
2. In Render, create a new **Web Service** (or use `backend/render.yaml` as a Blueprint).
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
3. Set environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-atlas-uri>`
   - `CLIENT_URL=https://<your-vercel-domain>.vercel.app`
   - `SITE_URL=https://<your-vercel-domain>.vercel.app`
   - `JWT_ACCESS_SECRET=<strong-random-64-char-string>`
   - `JWT_REFRESH_SECRET=<different-strong-random-64-char-string>`
   - `COOKIE_SECURE=true`
   - `COOKIE_SAME_SITE=none`
   - `ADMIN_NAME=Nagendra Kumar Sharma`
   - `ADMIN_EMAIL=<your-admin-email>`
   - `ADMIN_PASSWORD=<strong-admin-password>`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_RECEIVER_EMAIL`
4. After the first deploy, open the Render shell and run:
   ```bash
   npm run seed
   ```
   This seeds your real profile, skills, experience, education, projects, services, and creates your admin account idempotently.

## 4. Frontend Deployment (Vercel)
1. Import the GitHub repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. Build settings (auto-detected via Vite):
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Set environment variables:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api/v1`
   - `VITE_SITE_URL=https://<your-vercel-domain>.vercel.app`
5. Deploy! `frontend/vercel.json` already handles SPA route rewrites and security headers.

## 5. Cross-Domain Cookie Notes
Because Vercel and Render run on different domains:
- Backend sets `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=none`.
- Frontend Axios sends `withCredentials: true`.
- Backend CORS `CLIENT_URL` must match your exact Vercel HTTPS origin (no trailing slash).
