# 🕯️ Lumière — Candles & Concrete Store

A luxury e-commerce store for handcrafted candles and concrete objects. Built with Next.js, Node.js, and MongoDB.

---

## ✨ Features

### Storefront
- Beautiful homepage with hero, categories, featured products, testimonials
- Shop page with search, filters, and sorting
- Product detail page with image gallery, specs, reviews
- Cart with quantity management and discount codes
- 3-step checkout: Delivery Info → Payment → Review
- COD and Instapay payment methods
- Guest checkout (no account required)
- Order confirmation with order number

### Authentication
- Email/password registration & login
- Google OAuth (UI ready, add your client ID)
- JWT-based auth with persistent sessions

### User Account
- Profile management
- Order history
- Saved addresses
- Wishlist

### Admin Dashboard
- Revenue & stats overview
- Product management (add/edit/delete)
- Order management with status updates
- Customer list

---

## 🚀 Quick Start

### 1. Backend

```bash
cd backend
npm install
# Edit .env — set your MONGODB_URI and JWT_SECRET
npm start        # production
# or
node server.js   # development
```

The API runs on `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
npm install
# Edit .env.local if needed (API URL defaults to localhost:5000)
npm run dev      # development — http://localhost:3000
npm run build && npm start   # production
```

---

## 🔧 Environment Variables

### Backend (`backend/.env`)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/candle-store
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=30d
NODE_ENV=development
```

### Frontend (`frontend/.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

---

## 🛒 Discount Codes (Demo)
| Code | Discount |
|------|----------|
| LUMIERE10 | 10% off |
| WELCOME15 | 15% off |
| SUMMER20 | 20% off |

---

## 💳 Payment Methods
- **Cash on Delivery (COD)** — pay on arrival
- **Instapay** — transfer then enter reference number

---

## 🗂️ Project Structure

```
candle-store/
├── backend/
│   ├── models/         # User, Product, Order
│   ├── routes/         # auth, products, orders, cart, wishlist, admin
│   ├── middleware/      # JWT auth, admin guard
│   └── server.js
└── frontend/
    ├── app/
    │   ├── page.tsx              # Homepage
    │   ├── shop/                 # Product listing
    │   ├── product/[slug]/       # Product detail
    │   ├── cart/                 # Cart management
    │   ├── checkout/             # 3-step checkout
    │   ├── order-confirmation/   # Thank you page
    │   ├── auth/login/           # Sign in
    │   ├── auth/register/        # Sign up
    │   ├── account/              # User dashboard
    │   ├── wishlist/             # Saved items
    │   └── admin/                # Admin panel
    ├── components/
    │   ├── layout/     # Navbar, Footer
    │   ├── product/    # ProductCard
    │   └── cart/       # CartDrawer
    ├── store/          # Zustand (auth, cart, wishlist)
    ├── lib/            # API client, mock data
    └── types/          # TypeScript types
```

---

## 🎨 Design System

- **Fonts**: Cormorant Garamond (headings) + Jost (body)
- **Palette**: Cream · Walnut · Espresso · Gold · Sage
- **Feel**: Luxury, warm, artisanal, calming

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| State | Zustand (with persistence) |
| Backend | Node.js, Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Payments | Cash on Delivery, Instapay |

---

## 🔜 To Connect Live Backend

1. Set up MongoDB Atlas or local MongoDB
2. Update `MONGODB_URI` in `backend/.env`
3. Change `NEXT_PUBLIC_API_URL` to your deployed API URL
4. Update cart/wishlist pages to use API instead of local state

---

Made with ❤️ for Lumière — Handcrafted in Egypt
