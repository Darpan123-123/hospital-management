# Hospital Management System

A complete full-stack **Hospital Management System** built as an Online Business Project.

## ✨ Features

- **Authentication**: Secure sign-up / login with JWT (cookie-based)
- **Role-based Access**: Admin, Doctor, Patient, Receptionist
- **Patients CRUD**: Register and view patient records
- **Doctors Directory**: Specializations, fees, availability
- **Appointments**: Book, confirm, complete, cancel (with auto bill creation)
- **Pharmacy / Inventory**: Medicines as products — stock management, low-stock alerts
- **Billing / Orders**: Consultation bills created on appointment booking
- **Dashboard**: Live stats overview

## 🛠️ Tech Stack

| Layer       | Technology                  |
|-------------|-----------------------------|
| Frontend    | Next.js 15 (App Router), React 19, Tailwind CSS |
| Backend     | Next.js API Routes          |
| Database    | SQLite (Prisma ORM) — `prisma/dev.db` file |
| Auth        | JWT (jose) + bcryptjs       |
| Validation  | Zod-ready structure         |

## 📁 Project Structure

```
hospital-management-system/
├── prisma/
│   ├── schema.prisma      # Database models
│   ├── seed.ts            # Seed data (demo accounts + sample data)
│   └── dev.db             # SQLite database file (generated)
├── src/
│   ├── app/
│   │   ├── api/           # Backend API routes
│   │   │   ├── auth/      # login, register, logout, me
│   │   │   ├── appointments/
│   │   │   ├── doctors/
│   │   │   ├── patients/
│   │   │   ├── medicines/
│   │   │   └── dashboard/
│   │   ├── dashboard/     # Protected pages
│   │   ├── login/
│   │   ├── register/
│   │   ├── layout.tsx
│   │   └── page.tsx       # Landing page
│   ├── components/        # Sidebar etc.
│   └── lib/               # prisma, auth, utils
├── .env.example
├── package.json
└── README.md
```

## 🚀 Getting Started (Local)

### 1. Install dependencies

```bash
cd hospital-management-system
npm install
```

### 2. Setup environment

```bash
cp .env.example .env
```

### 3. Create database & seed

```bash
npx prisma db push
npm run db:seed
```

This creates `prisma/dev.db` (the **DB file** deliverable).

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🔑 Demo Accounts

Password for **all** accounts: `password123`

| Role          | Email                     |
|---------------|---------------------------|
| Admin         | admin@hospital.com        |
| Doctor        | dr.ahmed@hospital.com     |
| Doctor        | dr.sara@hospital.com      |
| Patient       | patient1@example.com      |
| Receptionist  | reception@hospital.com    |

## 📦 Deliverables

1. **Complete source code** — this repository
2. **GitHub public repo** — push this folder to your GitHub
3. **Vercel live link** — deploy to Vercel (see below)
4. **DB file** — `prisma/dev.db` after running `prisma db push` + seed

## 🌐 Deploy to Vercel

> Note: SQLite works for local/demo. For production on Vercel, switch to **Turso** (libSQL) or **PostgreSQL** (Neon/Supabase) because Vercel filesystem is ephemeral.

### Quick deploy (SQLite for demo):

1. Push code to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Add environment variables:
   - `DATABASE_URL` = `file:./dev.db` (or better: use a hosted DB)
   - `JWT_SECRET` = any long random string
4. Deploy

### Recommended production DB (free):

Use **Neon** or **Supabase** Postgres:

1. Create free Postgres database
2. Update `prisma/schema.prisma`:
   ```
   provider = "postgresql"
   url      = env("DATABASE_URL")
   ```
3. Set `DATABASE_URL` in Vercel to your connection string
4. Run `npx prisma db push` and seed against the remote DB

## 📤 Push to GitHub

```bash
git init
git add .
git commit -m "Hospital Management System - complete project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/hospital-management-system.git
git push -u origin main
```

Make the repository **Public**.

## 📋 Requirements Covered

| Requirement                    | Implementation                          |
|--------------------------------|-----------------------------------------|
| Online Business Project        | Full web app (HMS)                      |
| Database Integration           | Prisma + SQLite (users, patients, doctors, appointments, medicines, bills) |
| Authentication                 | Sign-up + Login with JWT cookies        |
| CRUD Operations                | Appointments, Patients, Doctors, Medicines |
| Order/Checkout Processing      | Appointment booking creates Bill (order) automatically |
| GitHub public repo             | Instructions above                      |
| Vercel live link               | Instructions above                      |
| DB file                        | `prisma/dev.db`                         |

## License

MIT — free to use for academic / portfolio projects.
