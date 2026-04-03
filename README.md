# QuickMart POS - Retail Shopping Cart & Billing System

A full-stack retail billing web application built with React, Node.js, Express, and Supabase (PostgreSQL).

## Deployment Stack

| Service | Layer | URL |
|---------|-------|-----|
| **Netlify** | Frontend (React) | `your-site.netlify.app` |
| **Vercel** | Backend (Express API) | `your-api.vercel.app` |
| **Supabase** | Database (PostgreSQL) | `your-project.supabase.co` |

## Features

- 🛒 **Product Management** – Add, edit, delete, search products with barcode/code support
- 🛍️ **Shopping Cart** – Add items, update quantities, auto-calculate subtotal/tax/total
- 🧾 **Bill Generation** – Generate bills with unique bill numbers, customer details, discounts
- 📱 **QR Payment** – UPI QR code for mobile payment via Google Pay, PhonePe, Paytm
- 🖨️ **Invoice** – Print-friendly invoices with PDF download
- 📊 **Dashboard** – Daily sales overview, quick actions, recent bills
- 📈 **Sales History** – Filter by date/status, pagination, CSV export
- 🌙 **Dark Mode** – Toggle dark/light theme
- 🔐 **Auth** – JWT-based login with admin/staff roles

## Setup & Deployment

### Step 1: Supabase Database Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in your Supabase dashboard
3. Copy and paste the contents of `server/supabase-schema.sql`
4. Click **Run** to create all tables
5. Go to **Settings > API** and copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **service_role key** (NOT the anon key)

### Step 2: Deploy Backend to Vercel

1. Push the `server/` folder to a GitHub repo (or use Vercel CLI)
2. Go to [vercel.com](https://vercel.com) → **New Project**
3. Import your repo and set the **Root Directory** to `server`
4. Add these **Environment Variables** in Vercel:
   ```
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_KEY=your-service-role-key
   JWT_SECRET=your-strong-secret-key
   UPI_ID=your-upi-id@bank
   SHOP_NAME=Your Shop Name
   SHOP_ADDRESS=Your Shop Address
   SHOP_PHONE=+91 XXXXXXXXXX
   SHOP_GSTIN=Your GSTIN
   FRONTEND_URL=https://your-site.netlify.app
   ```
5. Deploy! Note your Vercel URL (e.g., `https://your-api.vercel.app`)

### Step 3: Seed the Database

After deploying the backend, seed the database locally:
```bash
cd server
# Create .env with your Supabase credentials
npm install
npm run seed
```

### Step 4: Deploy Frontend to Netlify

1. Push the `client/` folder to a GitHub repo
2. Go to [netlify.com](https://netlify.com) → **New Site**
3. Import your repo and set:
   - **Base directory**: `client`
   - **Build command**: `npm run build`
   - **Publish directory**: `client/dist`
4. Add this **Environment Variable** in Netlify:
   ```
   VITE_API_URL=https://your-api.vercel.app
   ```
5. **Important**: Update `netlify.toml` — replace `your-vercel-backend-url.vercel.app` with your actual Vercel URL
6. Deploy!

### Step 5: Update CORS

In Vercel environment variables, set:
```
FRONTEND_URL=https://your-site.netlify.app
```

### Login Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shop.com | admin123 |
| Staff | staff@shop.com | staff123 |

## Local Development

### Backend
```bash
cd server
npm install
# Edit .env with your Supabase credentials
npm run seed    # Seed database (first time)
npm run dev     # Starts on port 5000
```

### Frontend
```bash
cd client
npm install
# For local dev, the Vite proxy handles /api requests
npm run dev     # Starts on port 3000
```

## Folder Structure

```
billingweb/
├── client/                  # React frontend (→ Netlify)
│   ├── public/_redirects    # Netlify SPA + API proxy
│   ├── netlify.toml         # Netlify build config
│   ├── src/
│   │   ├── components/      # Sidebar, Header, Layout
│   │   ├── context/         # AuthContext, CartContext
│   │   ├── pages/           # All page components
│   │   ├── services/        # API layer (axios)
│   │   ├── App.jsx          # Router
│   │   └── index.css        # Tailwind + custom styles
│   └── vite.config.js
├── server/                  # Express backend (→ Vercel)
│   ├── vercel.json          # Vercel serverless config
│   ├── config/db.js         # Supabase client
│   ├── controllers/         # Route handlers
│   ├── middleware/           # JWT auth
│   ├── routes/              # API routes
│   ├── seed/                # Data seeder
│   ├── supabase-schema.sql  # Database schema
│   ├── server.js            # Express entry
│   └── .env                 # Environment variables
└── README.md
```

## API Endpoints

### Auth
- `POST /api/auth/login` – Login
- `POST /api/auth/register` – Register (admin only)
- `GET /api/auth/me` – Current user

### Products
- `GET /api/products` – List (search/filter)
- `POST /api/products` – Create
- `PUT /api/products/:id` – Update
- `DELETE /api/products/:id` – Soft delete

### Bills
- `POST /api/bills` – Generate bill
- `GET /api/bills` – List (date/status filter)
- `GET /api/bills/:id` – Get single bill
- `PATCH /api/bills/:id/payment` – Update payment
- `GET /api/bills/:id/qr` – Generate QR
- `GET /api/bills/report/daily` – Daily report
- `GET /api/bills/export/csv` – CSV export
