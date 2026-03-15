# TaxiFlow — Full-Stack Taxi Management App

## Stack
- **Frontend**: Next.js 14 (App Router) + Tailwind CSS + Shadcn UI
- **Backend**: Node.js + Express + Prisma ORM
- **Database**: PostgreSQL

## Roles
| Role | Access |
|------|--------|
| Admin | Full system oversight, commission reports |
| Company | Manage cars, drivers, view earnings |
| Driver | Personal journal, mileage, earnings |

## Quick Start

### 1. Database
```bash
# Start PostgreSQL (Docker)
docker run -d --name taxi-postgres \
  -e POSTGRES_USER=taxi \
  -e POSTGRES_PASSWORD=secret \
  -e POSTGRES_DB=taxiflow \
  -p 5432:5432 postgres:16
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in DATABASE_URL and JWT_SECRET
npx prisma migrate dev --name init
npx prisma db seed
npm run dev            # runs on :4000
```

### 3. Frontend
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev            # runs on :3000
```

## Features
- **10% Commission**: Automatically deducted on every ride fare
- **Excel Car Import**: Companies upload `.xlsx` files to bulk-import cars
- **Driver Journal**: Daily mileage, earnings, notes log

## Project Structure
```
taxi-app/
├── frontend/          # Next.js 14 app
│   ├── app/
│   │   ├── (auth)/   # login, register
│   │   ├── admin/    # admin dashboard
│   │   ├── company/  # company portal
│   │   └── driver/   # driver portal
│   ├── components/
│   └── lib/
└── backend/           # Express API
    ├── src/
    │   ├── routes/
    │   ├── middleware/
    │   ├── services/
    │   └── utils/
    └── prisma/
```
