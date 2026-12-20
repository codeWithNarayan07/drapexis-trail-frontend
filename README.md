# Drapexis — 3D Luxury E-Commerce & Reselling Marketplace

Phase 1 frontend for **Infora Softwares Pvt. Ltd.**—a multi-tenant 3D e-commerce, fashion, and reselling platform built with Next.js, TypeScript, Three.js, Razorpay Sandbox, and role-based Edge Middleware.

## Key Features

- **3D Interactive Storefront:** 3D hero scene, 360° Product Studio (`Product3DViewer`) with live finish switching, hover zoom, and 8 product categories.
- **Role-Based Portals (RBAC):** Dedicated **Customer**, **Seller**, **Reseller**, and **Admin** dashboards protected by Next.js Edge Middleware (`httpOnly` HMAC-SHA256 session cookies).
- **Checkout & Payments:** Stock-validated cart, dynamic coupons, Cash on Delivery, and live **Razorpay Sandbox** with server-side HMAC-SHA256 verification.
- **Order Lifecycle:** 8-stage order tracking (`Pending` → `Delivered` / `Cancelled`) synchronized across Customer, Seller, Reseller, and Admin views.
- **Admin Control Panel:** Centralized management for users, seller/reseller approvals, catalog, orders, banners, offers, and coupons.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React, TypeScript, Tailwind CSS
- **3D & Motion:** Three.js, React Three Fiber, Drei, Framer Motion, GSAP
- **Auth & Payments:** Edge Middleware (`src/middleware.ts`), Razorpay Checkout + Node Crypto HMAC
- **Backend Ready:** Toggle `NEXT_PUBLIC_USE_MOCK_API=false` to connect to the Node.js / PostgreSQL / Prisma API

## Quick Start

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Create `.env.local`:**

   ```env
   NEXT_PUBLIC_USE_MOCK_API=true
   NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api
   NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_test_key_id
   RAZORPAY_KEY_ID=your_razorpay_test_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
   AUTH_SESSION_SECRET=your_random_secret
   ```

3. **Run locally:**

   ```bash
   npm run dev
   ```

4. **Production build:**
   ```bash
   npm run build && npm start
   ```

## Demo Access

- **Admin (`/admin`):** `admin@drapexis.com` / `Admin@123`
- **Portals (`/account/login`):** Select `Customer`, `Seller`, `Reseller`, or `Admin`.

---

© 2026
