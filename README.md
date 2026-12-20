<div align="center">

# Drapexis — 3D E-Commerce & Reselling Marketplace

**A trial multi-tenant 3D e-commerce, fashion, and reselling platform built by Narayan.**

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-R3F-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Styled-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-Sandbox-02042B?style=for-the-badge&logo=razorpay&logoColor=3395FF)
![Build](https://img.shields.io/badge/Build-Passing-2A6B41?style=for-the-badge)

<!-- Optional: Replace with a real screenshot or GIF from your repo (e.g., ./public/preview.png) -->
<!-- ![Drapexis Preview](./public/preview.png) -->

</div>

---

## Overview

**Drapexis** is a trial full-featured e-commerce frontend built to demonstrate a modern, interactive shopping and reselling experience. Traditional online stores rely on static product photos and fragmented seller tools; Drapexis brings together real-time **360° 3D product previews**, **role-based dashboards** for Customers, Sellers, Resellers, and Admins, **Razorpay Sandbox payments**, and an **8-stage order lifecycle** inside a single, modular Next.js application.

---

## Key Features

- **Interactive 3D Storefront:** Real-time 3D Hero canvas (`HeroScene`) and a 360° Product Studio (`Product3DViewer`) with live material/finish switching, hover zoom, model previews, and 8 curated categories.
- **Role-Based Portals & Security (RBAC):** Dedicated workspaces for **Customer**, **Seller**, **Reseller**, and **Admin**, guarded by Next.js Edge Middleware (`src/middleware.ts`) using `httpOnly` HMAC-SHA256 signed session cookies.
- **Razorpay Sandbox Checkout:** Stock-validated shopping bag, dynamic coupon validation (`WELCOME10` and Admin-created codes), Cash on Delivery (COD), and live Razorpay Test Checkout with server-side HMAC-SHA256 signature verification.
- **8-Stage Order Management:** Full order tracking (`Pending` → `Confirmed` → `Processing` → `Packed` → `Shipped` → `Out for Delivery` → `Delivered` / `Cancelled`) plus return requests, synchronized across portals.
- **Reseller Margin & Attribution Flow:** Built-in margin calculator, tracked referral link generation (`?ref=...`), and cross-portal order attribution.
- **Admin Control Panel (`/admin`):** Centralized management for customers, seller/reseller approvals, products, categories, orders, homepage banners, promotional offers, and coupons.

---

## Tech Stack

| Layer                | Technologies                                                                                    |
| :------------------- | :---------------------------------------------------------------------------------------------- |
| **Framework**        | Next.js 15 (App Router), React, TypeScript                                                      |
| **Styling & Motion** | Tailwind CSS, Framer Motion, GSAP                                                               |
| **3D Visualization** | Three.js, React Three Fiber, Drei                                                               |
| **Payments**         | Razorpay Checkout SDK + Server-Side Node Crypto HMAC-SHA256                                     |
| **Auth & Security**  | Next.js Edge Middleware, Web Crypto HMAC-SHA256 Signed `httpOnly` Cookies                       |
| **Backend Ready**    | REST API abstraction layer (`NEXT_PUBLIC_USE_MOCK_API=false` for Node.js / PostgreSQL / Prisma) |

---

## Prerequisites

- **Node.js** `v18.18+` or `v20+`
- **npm** `v9+`
- **Razorpay Test Account** _(optional — falls back to Demo Sandbox mode with real HMAC verification if keys are omitted)_

---

## Installation & Setup

1. **Clone the repository**

   ```bash
   git clone [https://github.com/](https://github.com/)<your-username>/drapexis-frontend.git
   cd drapexis-frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env.local` file in the root directory:

   ```env
   NEXT_PUBLIC_USE_MOCK_API=true
   NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api

   # Razorpay Sandbox Keys (Test Mode)
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=your_razorpay_test_secret

   # Session Cookie Signing Secret
   AUTH_SESSION_SECRET=replace_with_a_strong_32_char_secret
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Run a production build**
   ```bash
   npm run build
   npm start
   ```

---

## Usage & Examples

### Demo Accounts

- **Admin Control Panel (`/admin`):** `admin@drapexis.com` / `Admin@123`
- **Storefront & Role Portals (`/account/login`):** Select **Customer**, **Seller**, **Reseller**, or **Admin** to sign in and issue a role-scoped `httpOnly` session cookie.

### Key Routes & API Endpoints

| Route / Endpoint                                         | Purpose                                                           |
| :------------------------------------------------------- | :---------------------------------------------------------------- |
| `/`                                                      | 3D Hero, Curated Collections, 360° Atelier Showcase               |
| `/category/[slug]` & `/product/[slug]`                   | Category catalog with 3D preview & Product Detail Page            |
| `/cart`, `/checkout`, `/orders`                          | Stock-validated bag, Razorpay/COD checkout, 8-stage order tracker |
| `/portal/customer`, `/portal/seller`, `/portal/reseller` | Role-protected dashboards                                         |
| `/admin`                                                 | Admin Control Panel (Admin role only)                             |
| `POST /api/auth/session` & `DELETE /api/auth/session`    | Issues / clears signed `httpOnly` session cookies                 |
| `POST /api/razorpay/create-order`                        | Creates a Razorpay Sandbox order                                  |
| `POST /api/razorpay/verify`                              | Verifies Razorpay payment signature via HMAC-SHA256               |

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── auth/session/          # Signed httpOnly session cookie route
│   │   └── razorpay/              # Order creation & HMAC verification routes
│   └── [...slug]/                 # Dynamic storefront, portal & admin routes
├── components/
│   ├── storefront.tsx             # Home, Catalog, PDP, Cart, Checkout, Orders, Account
│   ├── admin-portal.tsx           # Admin Control Panel (Customers, Sellers, Resellers, Orders, CMS)
│   ├── hero-scene.tsx             # 3D Hero Canvas
│   ├── product-3d-viewer.tsx      # 360° Interactive 3D Product Studio
│   └── motion-primitives.tsx      # Framer Motion reveal & tilt primitives
├── data/
│   └── mock.ts                    # Initial mock catalog & categories (trial mode)
├── lib/
│   ├── auth-token.ts              # Edge-safe HMAC-SHA256 token signer/verifier
│   ├── order-flow.ts              # Cross-portal order & 8-stage status sync
│   └── api.ts                     # Backend API client
└── middleware.ts                  # Role-based URL route protection
```

---

## Roadmap & Future Scope

- [ ] Connect frontend to live PostgreSQL + Prisma backend (`NEXT_PUBLIC_USE_MOCK_API=false`)
- [ ] Cloud media uploads (Cloudinary / Cloudflare R2 / AWS S3) for seller products & KYC docs
- [ ] Real-time order notifications & WebSocket status updates
- [ ] Custom `.glb` / `.gltf` 3D model uploads per product

---

## Contributing

Since this is a trial project, suggestions and improvements are welcome:

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Commit your changes (`git commit -m "feat: add your feature"`)
4. Push to the branch (`git push origin feat/your-feature`)
5. Open a Pull Request

---

## License & Contact

- **License:** MIT License (Trial Project)
- **Maintainer:** Narayan
- **GitHub:** [github.com/codeWithNarayan07](https://github.com/codeWithNarayan07)
