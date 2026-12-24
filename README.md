# Sweety

A full-stack blood glucose tracking and monitoring application built with React, Node.js, Express and PostgreSQL.

## Features

- User registration, secure login and email OTP verification
- Password recovery using email OTP
- bcrypt password hashing and JWT authentication
- Create, view, update and delete glucose readings
- Four daily slots: Morning, After Breakfast, After Lunch and After Dinner
- Glucose validation: 40–600 mg/dL
- One reading per slot per day
- Daily, month-to-date and monthly reports
- Dashboard statistics and weekly trend chart
- User-specific data access
- Paginated reading history with advanced filters and calendar view
- CSV export of filtered reading history
- Analytics dashboard with daily trends and slot-wise charts

## Tech Stack

- Frontend: React, Vite, React Router, Recharts
- Backend: Node.js, Express.js
- Database: PostgreSQL (Neon)
- Authentication: JWT, bcrypt
- Validation: Zod

## Project Structure

- `src/` - React frontend
- `server/src/` - Express backend
- `server/src/controllers/` - API controllers
- `server/src/routes/` - API routes
- `server/src/db/` - Database schema, migrations and seed
- `server/src/middleware/` - Authentication and error handling

## Prerequisites

- Node.js 20+
- pnpm
- PostgreSQL database or Neon account

## Installation

### 1. Frontend setup

From the project root:

    pnpm install
    cp -n .env.example .env

Configure root `.env`:

    VITE_API_URL=http://localhost:5000/api

### 2. Backend setup

    cd server
    pnpm install
    cp -n .env.example .env

Configure `server/.env`:

    NODE_ENV=development
    PORT=5000
    CLIENT_URL=http://localhost:5173
    DATABASE_URL=your_neon_pooled_connection
    DIRECT_URL=your_neon_direct_connection
    JWT_SECRET=your_secure_secret_at_least_32_characters
    JWT_EXPIRES_IN=7d
    BCRYPT_ROUNDS=12

Never commit actual credentials or environment files.

### 3. Database setup

From the server directory:

    pnpm migrate
    pnpm seed

### 4. Start the application

Start the backend from `server/`:

    pnpm dev

Start the frontend from the project root in another terminal:

    pnpm dev

Frontend: http://localhost:5173
Backend: http://localhost:5000

## Demo Account

The demo account is created by the database seed script. It is intended only for local assessment demonstrations. Change the password before using any publicly accessible deployment.

Email: `demo@Sweety.local`
Password: `GlucoDemo@2026`

The seed script creates synthetic readings for seven days. Re-running it does not create duplicate readings.

## Testing

### Frontend Tests

Run from the project root:

```bash
pnpm test
pnpm lint
pnpm build
```

Frontend tests use Vitest and cover validation utilities, glucose readings, formatting, and input rules.

### Backend Tests

Run from the `server` directory:

```bash
pnpm test
pnpm check
```

Backend tests use Node.js built-in test runner and cover authentication, reading, pagination, and report validation schemas.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current profile |
| PUT | /api/auth/me | Update profile |
| GET | /api/readings | List readings |
| POST | /api/readings | Create reading |
| GET | /api/readings/:id | Get reading |
| PUT | /api/readings/:id | Update reading |
| DELETE | /api/readings/:id | Delete reading |
| GET | /api/reports/daily | Daily report |
| GET | /api/reports/month-to-date | Month-to-date report |
| GET | /api/reports/monthly | Monthly report |
| GET | /api/reports/weekly-trend | Weekly trend |
| GET | /api/reports/analytics | Date-range analytics |

Protected endpoints require a Bearer JWT token.

## Validation Rules

- Glucose values must be whole numbers between 40 and 600 mg/dL.
- Future reading dates are not allowed.
- Only one reading per slot per day is allowed.
- Maximum four readings per day.
- Users can access only their own readings.

## Security

- Passwords are hashed using bcrypt.
- JWT authentication protects private endpoints.
- API inputs are validated using Zod.
- Helmet security headers are enabled.
- Authentication endpoints use rate limiting.
- Environment files and secrets are excluded from Git.

## Assumptions and Future Improvements

- Application dates use the Asia/Kolkata timezone.
- Each user can record four daily readings.
- Settings preferences currently use browser local storage.
- Future improvements may include automated reminders, doctor access and Redis caching.

## Assessment Submission Notes

- The repository contains the frontend, backend, database migrations and seed script.
- Docker Compose supports both local image builds and published Docker Hub images.
- Email OTP delivery requires the user to configure their own Brevo credentials.
- Demo readings are synthetic sample data, not real patient records.

## License

Created as a software development assessment project.


## Run Using Docker Hub Images

Prebuilt Sweety images are publicly available on Docker Hub:

- Frontend: https://hub.docker.com/r/mrunaligupta2311/sweety
- Image tags: `web` and `api`

### Prerequisites
- Docker Desktop or Docker Engine
- Docker Compose

### Start with prebuilt images

Clone the repository:

    git clone https://github.com/mrunaligupta2311/sweety.git
    cd sweety

Create your local configuration:

    cp .env.docker.example .env.docker

Edit `.env.docker` and provide a secure database password and JWT secret.

Start the application:

    docker compose --env-file .env.docker -f docker-compose.hub.yml up -d

Open the application:

    http://localhost:8080

### Optional: Enable email OTP

To enable email OTP, add your own `BREVO_API_KEY` and `BREVO_SENDER_EMAIL` to `.env.docker` before starting the application. Never publish these credentials.

### Stop the application

    docker compose --env-file .env.docker -f docker-compose.hub.yml down

To remove the database volume and its data:

    docker compose --env-file .env.docker -f docker-compose.hub.yml down -v

**Note:** The Docker Hub setup uses a separate PostgreSQL volume. It does not connect to the original Neon database.

## Docker Deployment

Docker Compose runs the frontend, Express API and PostgreSQL database together.

### Prerequisites

- Docker Engine
- Docker Compose

### Start the application

From the project root:

    docker compose up --build -d

Open:

- Frontend: http://localhost:8080
- Backend API: http://localhost:5000

The API automatically runs database migrations during startup.

### Add demo data

    docker compose exec api pnpm seed

Demo account:

- Email: `demo@Sweety.local`
- Password: `GlucoDemo@2026`

### Stop the application

    docker compose down

To remove containers and the local database volume:

    docker compose down -v

**Warning:** `docker compose down -v` permanently deletes the local Docker database data.

The Docker database is separate from the Neon database used during local development.


## Local Setup and Configuration

### Requirements
- Node.js 22 or newer
- pnpm
- PostgreSQL database

### Frontend
1. Install dependencies: `pnpm install`
2. Copy `.env.example` to `.env` and configure the values.
3. Start the frontend: `pnpm dev`

### Backend
1. Run `cd server && pnpm install`
2. Copy `server/.env.example` to `server/.env`.
3. Configure PostgreSQL connection strings, JWT secret, and Brevo credentials.
4. Run database migrations: `pnpm migrate`
5. Start the API: `pnpm dev`

### Email Authentication
Sweety supports email verification during registration, verification resending,
and password reset through Brevo. Configure a valid Brevo API key and verified
sender identity before testing email delivery.

### Validation
- Frontend: `pnpm lint`, `pnpm test`, `pnpm build`
- Backend: `cd server && pnpm check && pnpm test`
- Docker configuration: `docker compose config --quiet`

Never commit real `.env` files or expose API keys, database credentials, or JWT secrets.
