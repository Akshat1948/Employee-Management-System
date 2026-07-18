# SAIL Asset Management Dashboard

A modern, high-fidelity, production-ready Asset Management System built using React (v19), TypeScript, Tailwind CSS (v4), FastAPI, PostgreSQL, SQLAlchemy, and Alembic.

The application allows system administrators to import computer equipment profiles from an Excel sheet, automatically map columns, validate data entries, and manage workstations under strict role-based access control.

---

## ⚓ Key Features

- **Automatic Schema Mapping**: Automatically maps and imports workstation data from Excel.
- **Strict Data Scoping & Roles**:
  - **ADMIN**: Global analytics view, add/edit/delete assets, import Excel files, full User Management (create/update/delete/reset passwords), and Excel data export.
  - **STAFF HEAD**: View department-specific metrics/assets, add new assets, edit assets, filter/search assets, and export department records. Cannot delete assets or manage users.
  - **STAFF**: Read-only access *only* to the specific workstation equipment mapped to their Staff Number.
- **Robust Database Engine**: Implemented using SQLAlchemy and Alembic migrations. Uses PostgreSQL for production, and automatically falls back to a local SQLite database if PostgreSQL is not active.
- **Exclusion of Sensitive Data**: In compliance with safety standards, all Monitor Make, Monitor Model, and Monitor Serial columns are completely omitted from the database schemas, UI screens, search, and exports.
- **Modern User Experience**: Premium sidebar layout using the Google Font *Outfit*, with full Dark Mode & Light Mode support, custom charts (using Recharts), paginated listings, search, multi-column filters, and confirmation dialogs.

---

## 📂 Project Structure

```text
SAIL DASHBOARD/
├── backend/
│   ├── alembic/              # Database migration scripts
│   ├── auth.py               # JWT verification & Password hashing
│   ├── config.py             # Environment configurations
│   ├── crud.py               # Data access logic & aggregations
│   ├── database.py           # SQLAlchemy setup with automatic fallback
│   ├── import_export.py      # Excel parser & exporter
│   ├── main.py               # FastAPI routers & Startup seed logic
│   ├── models.py             # DB Models for Users and Assets
│   ├── schemas.py            # Pydantic validation schemas
│   └── requirements.txt      # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/       # Modals & Dashboard layouts
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── StaffHeadDashboard.tsx
│   │   │   ├── StaffDashboard.tsx
│   │   │   ├── AssetManagement.tsx
│   │   │   └── UserManagement.tsx
│   │   ├── App.tsx           # Global state, theme toggle, and router
│   │   ├── index.css         # Tailwind v4 entrypoint
│   │   └── main.tsx          # Bootstrap entrypoint
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts        # Vite setup with proxy configured
├── docker-compose.yml        # PostgreSQL container setup
├── alembic.ini               # Alembic config
└── README.md                 # Setup manual
```

---

## 🔑 Demo Access Credentials

The application seeds default testing accounts automatically on startup:

| Role | Username | Password | Staff Number | Department | Permissions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` | `ADMIN001` | IT | Full access, user setup, Excel import/export |
| **Staff Head** | `head001` | `head123` | `89547` | ACVS | View & edit department assets, export |
| **Staff** | `staff001` | `staff123` | `87998` | ACVS | Read-only view of own workstation gear |

---

## 🚀 Setup & Execution Guide

### ⚡ Quick Start (Single-Command macOS)
You can start or stop the entire application (both backend and frontend) with a single command. The startup script handles virtual environment activation, checks python dependencies, boots the servers, opens your browser, and opens two live logging windows automatically:

* **To start the application**:
  ```bash
  ./start.sh
  ```

* **To stop the application**:
  ```bash
  ./stop.sh
  ```

---

### 1. Database (PostgreSQL Setup)

You can run PostgreSQL in a Docker container using the provided docker-compose file:

```bash
# Start PostgreSQL container in background
docker-compose up -d
```

> [!TIP]
> **No database setup needed for instant testing**: The application has an automatic fallback system. If PostgreSQL is not running or accessible, the backend will automatically initialize a local SQLite file (`sail_dashboard.db`) and run there.

---

### 2. Backend (FastAPI)

1. Create a Python virtual environment and activate it:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
2. Install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. Run Alembic migrations:
   ```bash
   alembic upgrade head
   ```
4. Start the backend API:
   ```bash
   cd backend
   uvicorn main:app --reload
   ```

*The API server will run at `http://127.0.0.1:8000`. On startup, it will automatically search for your Excel file at `/Users/akshatojha/Downloads/sail data.xlsx` and populate the database if it is empty!*

---

### 3. Frontend (React + Vite)

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the node packages:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```

*The frontend application will boot up at `http://localhost:5173`. Open it in your browser and log in with any of the demo accounts listed above.*

---

## ☁️ Production Deployment Guide

Follow these steps to deploy the application in a cloud environment using **Neon PostgreSQL** (Database), **Render** (FastAPI Backend), and **Vercel** (Vite Frontend).

### 1. Database Setup (Neon PostgreSQL)
1. Go to [Neon.tech](https://neon.tech/) and sign up.
2. Create a new project and database instance.
3. Copy the **Connection String** from the Neon dashboard (e.g., `postgresql://alex:xxxxxx@ep-cool-butterfly-123456.us-east-2.aws.neon.tech/neondb?sslmode=require`).
4. This connection string is your `DATABASE_URL` environment variable.

---

### 2. Backend Deployment (Render)
1. Log in to [Render](https://render.com/).
2. Push your project repository to GitHub or GitLab.
3. On Render, click **New** -> **Blueprint**.
4. Select your repository. Render will automatically read the `render.yaml` file in your root directory.
5. Provide the following **Environment Variables** in Render's configuration form:
   - `DATABASE_URL`: Your Neon PostgreSQL Connection String.
   - `SECRET_KEY`: A secure random hex string for JWT encoding.
   - `ALGORITHM`: `HS256`
   - `ACCESS_TOKEN_EXPIRE_MINUTES`: `1440`
   - `CORS_ORIGINS`: Set this to your frontend URL on Vercel (e.g., `https://your-app.vercel.app`) or `*` for testing.
6. Click **Deploy**. Render will build and deploy the FastAPI backend. Take note of the deployed backend URL (e.g., `https://sail-dashboard-backend.onrender.com`).

---

### 3. Frontend Deployment (Vercel)
1. Log in to [Vercel](https://vercel.com/).
2. Click **Add New** -> **Project** and import your repository.
3. Configure the Vercel deployment settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Under **Environment Variables**, add:
   - **Key**: `VITE_API_URL`
   - **Value**: Your Render backend URL (e.g., `https://sail-dashboard-backend.onrender.com` - *do not include a trailing slash*).
5. Click **Deploy**. Vercel will build and launch your application.

*Finally, copy your Vercel deployment URL (e.g., `https://your-app.vercel.app`) and update the `CORS_ORIGINS` environment variable in your Render settings to lock down CORS access.*
