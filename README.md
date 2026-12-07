# NagoMD — Fashion E-Commerce Platform

NagoMD is a full-stack fashion e-commerce platform structured as a three-app workspace:

- **`frontend/`** — Customer storefront built with Next.js 16, React 19, Tailwind CSS v4, Framer Motion, and Lucide React (`http://localhost:3000`).
- **`admin/`** — Admin management panel built with Next.js 16, React 19, and Tailwind CSS v4 (`http://127.0.0.1:3002`).
- **`backend/`** — REST API built with Express 5 and PostgreSQL (`http://localhost:5000`).

---

## Repository Structure

```text
Eccomers-Platform/
├── backend/                  # Express 5 + PostgreSQL API (port 5000)
│   ├── config/               # PostgreSQL pool & schema initialization (db.js)
│   ├── controllers/          # Auth, cart, order, payment, product, upload handlers
│   ├── middleware/           # Auth & request middleware
│   ├── models/               # Data models
│   ├── routes/               # /auth, /products, /cart, /orders, /payment, /upload
│   ├── utils/                # Helper utilities
│   ├── .env.example          # Backend environment template
│   └── server.js             # API entry point
├── frontend/                 # Customer storefront (Next.js, port 3000)
│   └── src/
│       ├── app/              # Pages: /, /login, /cart, /orders, /contact, /clothing/[slug], /accessories/[slug], /grooming/[id]
│       ├── components/       # Shared UI components (Navbar, etc.)
│       ├── lib/              # API client & catalog utilities
│       └── CartContext.jsx   # Global cart state provider
├── admin/                    # Admin dashboard (Next.js, port 3002)
│   └── src/
│       ├── app/              # Pages: /, /addaccessories, /addcategories, /addgrooming, /listproducts, /managebookings
│       ├── components/       # DashboardPage, Navbar, AdminPageBackground
│       └── lib/              # Admin API & order/catalog helpers
└── README.md
```

---

## Prerequisites

- **Node.js** (v18+ or v20+ recommended) & **npm**
- **PostgreSQL** running locally (or a reachable PostgreSQL connection string)

---

## 1. Backend Setup & Run (`http://localhost:5000`)

1. Install dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Create `backend/.env` from the template:

   ```bash
   cp .env.example .env
   ```

   Configure the values in `backend/.env`:

   | Variable | Required | Default / Example | Description |
   | --- | --- | --- | --- |
   | `PORT` | No | `5000` | API server port |
   | `DATABASE_URL` | Yes | `postgresql://swap_app:swap_dev_password@localhost:5432/swap` | PostgreSQL connection string |
   | `PGSSL` | No | `false` | Set `true` if PostgreSQL requires SSL |
   | `JWT_SECRET` | Yes | `replace-with-a-long-random-string` | Secret used to sign JWT tokens |
   | `JWT_EXPIRES_IN` | No | `7d` | Token expiration |
   | `CLIENT_URL` | No | `http://localhost:3000` | Storefront URL |
   | `BACKEND_URL` | No | `http://localhost:5000` | Public API URL |
   | `CLOUDINARY_*` | No | — | Optional Cloudinary credentials (falls back to `backend/uploads` when unset) |
   | `STRIPE_SECRET_KEY` | No | — | Optional Stripe secret key for online checkout |
   | `STRIPE_CURRENCY` | No | `inr` | Stripe currency code |
   | `BREVO_API_KEY` | No | — | Optional Brevo API key (OTPs log to console when unset) |
   | `BREVO_SENDER_EMAIL` | No | `no-reply@nagomd.local` | Sender email for OTPs |
   | `BREVO_SENDER_NAME` | No | `NagoMD` | Sender display name |

3. Start the API server (automatically initializes the PostgreSQL schema on startup):

   ```bash
   npm start
   # or with auto-reload during development:
   npm run dev
   ```

   - Health check: `GET http://localhost:5000/api/health`
   - Mounted routes: `/auth`, `/products`, `/cart`, `/orders`, `/payment`, `/upload`, `/uploads`

---

## 2. Frontend Setup & Run (`http://localhost:3000`)

1. Install dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. *(Optional)* Create `frontend/.env.local` if your backend is not running on `http://localhost:5000`:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` (and `http://localhost:3000/login`, `/cart`, `/orders`, `/contact`, etc.).

   Other scripts in `frontend/`:

   ```bash
   npm run build   # Production build (use `npx next build --webpack` if Turbopack fails)
   npm run start   # Run production build
   npm run lint    # Run ESLint
   ```

---

## 3. Admin Setup & Run (`http://127.0.0.1:3002`)

1. Install dependencies:

   ```bash
   cd admin
   npm install
   ```

2. Start the admin development server:

   ```bash
   npm run dev
   ```

   This runs `next dev --webpack --hostname 127.0.0.1 -p 3002`. Open `http://127.0.0.1:3002`.

   - On first launch (when no admin exists in the database), `http://127.0.0.1:3002/login` allows creating the initial admin account.
   - To create or promote an admin account from the CLI at any time, run inside `backend/`:
     ```bash
     npm run create-admin -- admin@nagomd.local YourPassword123 "Admin Name"
     ```

   Other scripts in `admin/`:

   ```bash
   npm run build   # Production build
   npm run start   # Run production build
   npm run lint    # Run ESLint
   ```

---

## Running All Services Together

Open **3 terminals** from the repository root:

1. **Terminal 1 (Backend):**
   ```bash
   cd backend && npm start
   ```
2. **Terminal 2 (Storefront Frontend):**
   ```bash
   cd frontend && npm run dev
   ```
3. **Terminal 3 (Admin Panel):**
   ```bash
   cd admin && npm run dev
   ```

Once all three are running:
- **Customer Storefront:** `http://localhost:3000`
- **Admin Dashboard:** `http://127.0.0.1:3002`
- **Backend API:** `http://localhost:5000`
