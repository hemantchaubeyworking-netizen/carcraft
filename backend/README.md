# CarCraft Backend — Django REST API

High-performance, production-ready automotive dealership and service management backend built with **Django 6.1**, **Django REST Framework (DRF)**, **JWT Authentication**, and **MySQL / SQLite** support.

Designed to serve the independent React + Vite frontend via strict RESTful endpoints.

---

## Architecture Overview

```
CarCraft/
│
├── frontend/                     # React + Vite Client (Port 5173)
│
└── backend/                      # Django REST API (Port 8000)
    ├── manage.py
    ├── requirements.txt
    ├── .env
    ├── .env.example
    ├── .gitignore
    ├── README.md
    │
    ├── config/                   # Core Django project configuration
    │   ├── settings.py           # Environment-driven settings, DRF, JWT, CORS
    │   ├── urls.py               # Master API routing & media serving
    │   ├── wsgi.py
    │   └── asgi.py
    │
    ├── accounts/                 # Custom User model (Customer & Admin/Dealer), JWT Auth
    ├── vehicles/                 # Vehicles, Colors, 3-View Images, Stock Management
    ├── parts/                    # Spare parts & accessories inventory
    ├── services/                 # Automotive service catalog & customer service bookings
    ├── appointments/             # Test drive & showroom appointment scheduling
    ├── orders/                   # Vehicle & part orders with transactional stock controls
    ├── payments/                 # Razorpay payment orders & HMAC signature verification
    └── dashboard/                # Dealership KPIs, monthly revenue, and BI analytics
```

---

## Requirements

- **Python**: 3.11+ (Tested on Python 3.13)
- **Django**: 6.1.1
- **Database**: MySQL 8.0+ / 9.0+ (or SQLite for development fallback)
- **Pip Packages**: Listed in `requirements.txt`

---

## Quick Start Setup

### 1. Navigate to the Backend Directory
```bash
cd backend
```

### 2. Activate Virtual Environment
```bash
# Windows (PowerShell)
.\venv\Scripts\Activate.ps1

# Windows (Command Prompt)
.\venv\Scripts\activate.bat

# macOS / Linux
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables (`.env`)
Copy `.env.example` to `.env`:
```bash
copy .env.example .env
```

Edit `.env` with your settings:
```env
SECRET_KEY=django-insecure-carcraft-dealer-platform-key-2026-secure
DEBUG=True

# Database Configuration
# Default is SQLite. To switch to MySQL, set:
DB_ENGINE=django.db.backends.mysql
DB_NAME=carcraft_db
DB_USER=root
DB_PASSWORD=your_mysql_root_password
DB_HOST=127.0.0.1
DB_PORT=3306

# Razorpay API Credentials
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# React Frontend Origin
FRONTEND_URL=http://localhost:5173
```

---

## Database Configuration (MySQL & SQLite)

The backend natively supports both **MySQL** (via `mysqlclient`) and **SQLite**:
- If `DB_ENGINE=django.db.backends.mysql` and `DB_PASSWORD` are provided, the backend connects directly to MySQL (`carcraft_db`).
- If `DB_PASSWORD` is blank or `DB_ENGINE=django.db.backends.sqlite3`, it automatically runs on SQLite with zero extra setup.

### MySQL Database Preparation
In MySQL Workbench or MySQL CLI:
```sql
CREATE DATABASE IF NOT EXISTS carcraft_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## Database Migration & System Check

```bash
# 1. Run system integrity check
python manage.py check

# 2. Generate migrations (if models modified)
python manage.py makemigrations

# 3. Apply database migrations
python manage.py migrate
```

---

## Development Accounts & Seed Data

### 1. Default Pre-seeded Accounts
The database includes pre-configured development accounts:
- **Admin / Dealer**:
  - Email: `admin@carcraft.com`
  - Password: `admin123`
  - Role: `ADMIN` (Full dealership management & BI analytics)
- **Customer**:
  - Email: `customer@carcraft.com`
  - Password: `customer123`
  - Role: `CUSTOMER`

### 2. Creating a Custom Superuser
```bash
python manage.py createsuperuser
```
Prompts for email, name, and password.

### 3. Populating Seed Data
Generates realistic Indian automotive records (Tata, Mahindra, Hyundai, Toyota, Kia, BMW, etc.), 3-view images, colors, services, spare parts, appointments, and 5 months of order records for analytics:
```bash
python manage.py seed_data
```

---

## Running the Server & Testing

### Start Development Server
```bash
python manage.py runserver
```
API Root: `http://127.0.0.1:8000/`
Django Admin: `http://127.0.0.1:8000/admin/`

### Run Automated Test Suite
```bash
# Run all unit tests
python manage.py test

# Run end-to-end API integration verification script
python verify_api.py
```

---

## API Endpoints Reference

### 1. Authentication (`/api/auth/`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/register/` | Register new customer account | Public |
| `POST` | `/api/auth/login/` | Login with email/password; returns JWT | Public |
| `POST` | `/api/auth/refresh/` | Refresh JWT access token | Public |
| `GET` | `/api/auth/profile/` | Retrieve current user profile | Authenticated |
| `PATCH`| `/api/auth/profile/` | Update profile fields | Authenticated |
| `POST` | `/api/auth/logout/` | Blacklist refresh token & logout | Authenticated |
| `GET` | `/api/auth/customers/` | List registered customers | Admin/Dealer |

### 2. Vehicles (`/api/vehicles/`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/vehicles/` | List vehicles (with filter & search) | Public |
| `GET` | `/api/vehicles/<id>/` | Retrieve vehicle details | Public |
| `POST` | `/api/vehicles/` | Create a new vehicle | Admin/Dealer |
| `PUT` | `/api/vehicles/<id>/` | Full update of vehicle | Admin/Dealer |
| `PATCH`| `/api/vehicles/<id>/` | Partial update (e.g. stock_status) | Admin/Dealer |
| `DELETE`| `/api/vehicles/<id>/` | Delete vehicle | Admin/Dealer |
| `POST` | `/api/vehicles/<id>/images/` | Upload image for vehicle | Admin/Dealer |
| `POST` | `/api/vehicles/<id>/colors/` | Add color option to vehicle | Admin/Dealer |

**Filters supported:**
- `?search=Creta` (brand, model, variant, description)
- `?brand=Toyota`
- `?min_price=1000000&max_price=3000000`
- `?fuel_type=Petrol` (Petrol, Diesel, Electric, Hybrid, CNG)
- `?transmission=Automatic` (Manual, Automatic)
- `?body_type=SUV` (SUV, Sedan, Hatchback, etc.)
- `?stock_status=AVAILABLE`

### 3. Services & Bookings (`/api/services/`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/services/` | List all automotive services | Public |
| `GET` | `/api/services/<id>/` | Service details | Public |
| `POST` | `/api/services/` | Add new service | Admin/Dealer |
| `POST` | `/api/services/book/` | Book a service for vehicle | Customer |
| `GET` | `/api/services/bookings/` | List bookings (Customer: own / Admin: all) | Authenticated |
| `PATCH`| `/api/services/bookings/<id>/` | Update booking or payment status | Admin/Dealer |

### 4. Appointments & Test Drives (`/api/appointments/`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/appointments/` | List test drives (Customer: own / Admin: all) | Authenticated |
| `POST` | `/api/appointments/` | Book showroom visit or test drive | Public / Customer |
| `GET` | `/api/appointments/<id>/` | Retrieve appointment details | Authenticated |
| `PATCH`| `/api/appointments/<id>/` | Update status (Confirmed/Completed/Cancelled)| Authenticated |

### 5. Orders (`/api/orders/`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/orders/` | List orders (Customer: own / Admin: all) | Authenticated |
| `POST` | `/api/orders/` | Place order (validates stock & calculates total)| Customer |
| `GET` | `/api/orders/<id>/` | Order details | Authenticated |
| `PATCH`| `/api/orders/<id>/` | Update order status | Admin/Dealer |

### 6. Spare Parts (`/api/parts/`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/parts/` | List parts with search & category filters | Public |
| `GET` | `/api/parts/<id>/` | Retrieve part details | Public |
| `POST` | `/api/parts/` | Add spare part | Admin/Dealer |
| `PUT` | `/api/parts/<id>/` | Update spare part | Admin/Dealer |
| `DELETE`| `/api/parts/<id>/` | Delete spare part | Admin/Dealer |

### 7. Razorpay Payments (`/api/payments/`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/payments/create-order/` | Create Razorpay order | Customer |
| `POST` | `/api/payments/verify/` | Verify HMAC signature & update stock/order | Customer |
| `GET` | `/api/payments/` | Payment history (Customer: own / Admin: all) | Authenticated |

**Payment Workflow:**
1. Frontend calls `POST /api/payments/create-order/` with `{ amount, payment_type, order_id }`.
2. Backend creates Razorpay order and returns `razorpay_order_id` and public `key_id`.
3. React opens Razorpay Checkout modal.
4. On successful checkout, frontend sends `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` to `POST /api/payments/verify/`.
5. Backend verifies signature with cryptographic HMAC SHA256.
6. In a single atomic database transaction:
   - Payment status set to `SUCCESS`
   - Order status set to `CONFIRMED` and payment_status to `PAID`
   - Vehicle `stock_status` set to `SOLD`

### 8. Dealership BI Dashboard (`/api/dashboard/`)
*Restricted to Admin / Dealer users (`IsAdminOrDealer`).*

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard/summary/` | Total revenue, sales count, cars available/sold, pending orders |
| `GET` | `/api/dashboard/sales/` | Monthly sales, revenue, brand/body/fuel/transmission breakdown |
| `GET` | `/api/dashboard/revenue/` | Revenue split (Vehicles, Services, Spare Parts) |
| `GET` | `/api/dashboard/vehicles/` | Inventory breakdown by brand, fuel, body type, and status |
| `GET` | `/api/dashboard/customers/` | Customer count, recent signups, and customer metrics |
| `GET` | `/api/dashboard/services/` | Service booking metrics and popular services |
| `GET` | `/api/dashboard/appointments/` | Test drive counts, status distribution, and upcoming visits |

**Period Filters Supported:**
- `?period=today`
- `?period=week`
- `?period=month`
- `?period=last_month`
- `?period=year`
- `?start_date=2026-01-01&end_date=2026-06-30`

---

## CORS & Security Rules
- Production CORS origin reads from `FRONTEND_URL` in `.env`.
- `RAZORPAY_KEY_SECRET` is strictly kept on the backend and never exposed through API responses.
- Passwords are encrypted with PBKDF2 with SHA256 hashing. Plaintext passwords are never stored or returned.
- Sensitive files (`.env`, `db.sqlite3`, `media/`) are excluded from Git via `.gitignore`.
