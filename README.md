# Nagendra Kumar Sharma — Full-Stack MERN Developer Portfolio

A production-ready, fully functional Full-Stack MERN Developer Portfolio featuring a React + Vite + Tailwind + Framer Motion + GSAP frontend, an Express + MongoDB (Mongoose) MVC REST API backend, JWT HTTP-only cookie authentication, a complete Admin CMS dashboard, Cloudinary uploads, Nodemailer notifications, and real-time analytics.

## Tech Stack

- **Frontend:** React.js, Vite, Tailwind CSS, Framer Motion, GSAP, React Router DOM, Lucide React, Axios, React Hook Form, Zod, Recharts
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, JWT (access + refresh), bcrypt, Multer, Cloudinary, Nodemailer, Helmet, CORS, express-rate-limit, Zod

## Project Structure

```
/
├── backend/        # Express MVC REST API, 11 Mongoose models, auth, uploads, seed script
├── frontend/       # React/Vite SPA, animation system, 13 pages, Admin CMS dashboard
├── DEPLOYMENT.md   # Vercel + Render + MongoDB Atlas + Cloudinary guide
└── README.md
```

## Quick Start (Local Development)

### 1. Prerequisites
- Node.js >= 18
- MongoDB running locally (`mongod`) or a MongoDB Atlas connection string

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your MONGODB_URI, JWT secrets, ADMIN_EMAIL/ADMIN_PASSWORD, Cloudinary & SMTP credentials
npm install
npm run seed
npm run dev
```
The API will run at `http://localhost:5050` (health check: `http://localhost:5050/health`).

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
The app will run at `http://localhost:5173`.

### 4. Admin Dashboard
Navigate to `http://localhost:5173/admin/login` and sign in using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` you configured before running `npm run seed`.

> Public admin registration is intentionally disabled for security.

## API Overview (`/api/v1`)

| Module | Public Endpoints | Admin Endpoints (Protected) |
| --- | --- | --- |
| Health | `GET /health` | — |
| Auth | `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout` | `GET /auth/me` |
| Projects | `GET /projects`, `GET /projects/:slug` | `POST /projects`, `PUT /projects/:id`, `PATCH /projects/:id/publish`, `DELETE /projects/:id` |
| Skills | `GET /skills` | `POST /skills`, `PUT /skills/:id`, `DELETE /skills/:id` |
| Experience | `GET /experience` | `POST /experience`, `PUT /experience/:id`, `DELETE /experience/:id` |
| Education | `GET /education` | `POST /education`, `PUT /education/:id`, `DELETE /education/:id` |
| Services | `GET /services` | `POST /services`, `PUT /services/:id`, `DELETE /services/:id` |
| Blogs | `GET /blogs`, `GET /blogs/:slug` | `POST /blogs`, `PUT /blogs/:id`, `PATCH /blogs/:id/publish`, `DELETE /blogs/:id` |
| Contact | `POST /contact` | `GET /contact`, `PATCH /contact/:id`, `DELETE /contact/:id` |
| Subscribers | `POST /subscribers` | `GET /subscribers`, `DELETE /subscribers/:id` |
| Settings | `GET /settings` | `PUT /settings` |
| Analytics | `POST /analytics/track`, `GET /analytics/public-stats` | `GET /analytics/dashboard` |
| Uploads | — | `GET /uploads/status`, `POST /uploads/image`, `POST /uploads/resume`, `DELETE /uploads` |
| SEO | `GET /sitemap.xml` | — |
