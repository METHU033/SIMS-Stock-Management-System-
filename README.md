# 📦 SIMS – Stock Inventory Management System

A full-stack web application built for **AutoFix Ltd** to manage automotive spare parts inventory in real time. Replaces manual spreadsheet tracking with a secure, centralized digital system.

---

## 🛠 Tech Stack

| Layer       | Technology                              |
|-------------|------------------------------------------|
| Frontend    | React.js, Tailwind CSS, Recharts         |
| Backend     | Node.js, Express.js                      |
| Database    | MongoDB (via Mongoose ODM)               |
| Auth        | JSON Web Tokens (JWT) + bcryptjs         |
| Build Tool  | Vite                                     |

---

## 📁 Project Structure

```
sims/
├── backend/                  # Express.js API
│   ├── models/               # Mongoose models (User, Spare, StockIn, StockOut)
│   ├── routes/               # API route handlers
│   ├── middleware/           # JWT auth middleware
│   ├── server.js             # Entry point
│   └── .env.example          # Environment variable template
│
└── frontend/                 # React.js SPA
    ├── src/
    │   ├── api/              # Axios instance
    │   ├── context/          # Auth context (React Context + JWT)
    │   ├── components/       # Sidebar, Layout, Toast, ProtectedRoute
    │   ├── pages/            # Login, Register, Dashboard, Spares, StockIn, StockOut
    │   └── App.jsx           # Routes
    └── index.html
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/sims.git
cd sims
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/sims_db
JWT_SECRET=your_very_secret_key_here
JWT_EXPIRE=7d
```

Install dependencies and start:
```bash
npm install
npm run dev        # Development (nodemon)
# OR
npm start          # Production
```

### 3. Configure Frontend

```bash
cd ../frontend
npm install
npm run dev
```

Frontend runs on **http://localhost:5173** and proxies `/api` requests to the backend at **http://localhost:5000**.

---

## 🚀 Running the Full Application

Open two terminals:

**Terminal 1 – Backend**
```bash
cd sims/backend
npm run dev
```

**Terminal 2 – Frontend**
```bash
cd sims/frontend
npm run dev
```

Then open **http://localhost:5173** in your browser.

---

## 🔐 Authentication

SIMS uses **JWT (JSON Web Token)** authentication:
- Tokens are stored in `localStorage`
- Every API request includes `Authorization: Bearer <token>`
- Protected routes redirect unauthenticated users to `/login`
- Passwords are hashed with **bcryptjs** (salt rounds: 10)

---

## 🌐 API Reference

Base URL: `http://localhost:5000/api`

### Auth Routes

| Method | Endpoint             | Description                   | Auth Required |
|--------|----------------------|-------------------------------|---------------|
| POST   | `/auth/register`     | Register new user             | No            |
| POST   | `/auth/login`        | Login & receive JWT           | No            |
| GET    | `/auth/logout`       | Logout (client discards token)| Yes           |
| GET    | `/auth/me`           | Get current user              | Yes           |

**Register / Login Body:**
```json
{
  "username": "admin",
  "password": "password123",
  "role": "admin"
}
```

---

### Spare Parts Routes

| Method | Endpoint         | Description       | Auth Required |
|--------|------------------|-------------------|---------------|
| POST   | `/spares`        | Create spare part | Yes           |
| GET    | `/spares`        | Get all spares    | Yes           |
| GET    | `/spares/:id`    | Get single spare  | Yes           |
| PUT    | `/spares/:id`    | Update spare      | Yes           |
| DELETE | `/spares/:id`    | Delete spare      | Yes           |

**Create/Update Body:**
```json
{
  "name": "Brake Pads",
  "category": "Braking System",
  "quantity": 50,
  "unitPrice": 25.00
}
```

---

### Stock In Routes

| Method | Endpoint      | Description           | Auth Required |
|--------|---------------|-----------------------|---------------|
| POST   | `/stock-in`   | Record stock in       | Yes           |
| GET    | `/stock-in`   | View all stock-in     | Yes           |

**Body:**
```json
{
  "spareId": "<mongo_id>",
  "stockInQuantity": 20,
  "stockInDate": "2024-04-22"
}
```

**Business Logic:** Increases `Spare.quantity` and recalculates `Spare.totalPrice = quantity × unitPrice`.

---

### Stock Out Routes

| Method | Endpoint       | Description           | Auth Required |
|--------|----------------|-----------------------|---------------|
| POST   | `/stock-out`   | Record stock out      | Yes           |
| GET    | `/stock-out`   | View all stock-out    | Yes           |

**Body:**
```json
{
  "spareId": "<mongo_id>",
  "stockOutQuantity": 5,
  "stockOutDate": "2024-04-23"
}
```

**Business Logic:** Validates available stock → decreases `Spare.quantity` → calculates `stockOutTotalPrice = quantity × unitPrice`. Returns error if insufficient stock.

---

## 📊 Database Schema (MongoDB)

### User
```
_id, username (unique), password (hashed), role (admin|manager|staff)
```

### Spare
```
_id, name, category, quantity, unitPrice, totalPrice (auto-calculated)
```

### StockIn
```
_id, spare (FK→Spare), stockInQuantity, stockInDate, recordedBy (FK→User)
```

### StockOut
```
_id, spare (FK→Spare), stockOutQuantity, stockOutUnitPrice, stockOutTotalPrice, stockOutDate, recordedBy (FK→User)
```

---

## 🖥 Pages

| Route        | Page                 | Description                            |
|--------------|----------------------|----------------------------------------|
| `/login`     | Login                | JWT-based sign in                      |
| `/register`  | Register             | Create a new account                   |
| `/dashboard` | Dashboard            | Stats, charts, recent activity         |
| `/spares`    | Spare Management     | CRUD table for spare parts             |
| `/stock-in`  | Stock In             | Record incoming stock                  |
| `/stock-out` | Stock Out            | Record outgoing stock with price calc  |

---

## ✅ Features

- 🔐 Secure JWT authentication with hashed passwords
- 📦 Real-time inventory tracking
- 📊 Dashboard with bar/pie charts (Recharts)
- ➕ Stock-in records that auto-update quantity
- ➖ Stock-out with availability validation (prevents negative stock)
- 💵 Automatic total price calculations
- 🔍 Search/filter spare parts
- 🗑 Delete confirmation modals
- 🔔 Toast notifications for all actions
- 📱 Responsive layout

---

## 👨‍💻 Author

Built as part of the Full-Stack Holiday Package assessment for **AutoFix Ltd**.
