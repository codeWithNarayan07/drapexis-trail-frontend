# Drapexis — 3D E-Commerce & Reselling Marketplace (Trial Frontend)

A standalone Phase 1 frontend prototype for **Drapexis**, a multi-role 3D e-commerce, fashion, and reselling marketplace. Built with Next.js 15, TypeScript, and React Three Fiber, this trial repository demonstrates the end-to-end storefront, checkout, and role-based portal workflows using client-side mock data.

> **Note:** This repository is a standalone frontend trial. Authentication, payments, inventory CRUD, and order tracking are simulated locally via `localStorage` and mock datasets—no live backend is required to run or preview it.

---

## Tech Stack

| Layer                   | Technology                                                                     |
| :---------------------- | :----------------------------------------------------------------------------- |
| **Framework**           | Next.js 15 (App Router)                                                        |
| **Language**            | TypeScript                                                                     |
| **3D Graphics**         | Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`) |
| **State & Persistence** | React Hooks + Browser `localStorage`                                           |
| **Styling**             | Custom CSS (`globals.css`) with responsive layouts and reduced-motion support  |

---

## Implemented Modules

- **Public Storefront & 3D Hero:** Editorial homepage featuring an interactive React Three Fiber 3D scene (with automatic static fallback on small screens and `prefers-reduced-motion`).
- **8 Product Categories:** Dedicated pages for _Men's_, _Women's_, _Kids_, _Girls'_, _Electronics_, _Home & Kitchen_, _Beauty & Personal Care_, and _Footwear & Accessories_.
- **Catalog & Discovery:** Live product search, maximum price filtering, sorting (popular, low-to-high, high-to-low), and persistent wishlist.
- **Product Detail Pages (PDP):** Variant and size selection, image zoom, related products, and category-aware specifications (clothing size guides and care tables automatically hide on non-apparel items).
- **Cart, Checkout & Orders:** Persistent shopping bag, quantity controls, coupon support (try `WELCOME10` for 10% off), delivery address selection, Razorpay sandbox demo flow, and order history with cancellation requests.
- **Role-Based Portals:**
  - **Customer (`/portal/customer`):** Profile management, saved addresses link, and live order history.
  - **Seller (`/portal/seller`):** Overview metrics, live product creation form, business KYC profile, and marketplace records table.
  - **Reseller (`/portal/reseller`):** Interactive margin calculator, shareable product catalogue picker, and tracked `?ref=` referral link generation.
  - **Admin (`/portal/admin`):** Marketplace overview, quick product management, and interactive order status management.

---

## Project Structure

```text
drapexis-trail-frontend/
├── src/
│   ├── app/
│   │   ├── [...slug]/page.tsx   # Dynamic routing for categories, PDPs, cart, checkout, and portals
│   │   ├── globals.css          # Design system and responsive styles
│   │   ├── layout.tsx           # Root layout and metadata
│   │   └── page.tsx             # Storefront homepage entry
│   ├── components/
│   │   ├── hero-scene.tsx       # React Three Fiber 3D hero canvas
│   │   └── storefront.tsx       # Header, Footer, Storefront, Cart, Checkout, and Portals
│   ├── data/
│   │   └── mock.ts              # 8 categories, 24 seeded products, and sample orders
│   ├── lib/
│   │   └── api.ts               # API client scaffold
│   └── types/
│       └── index.ts             # Shared TypeScript interfaces
├── .env.example
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Local Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/codeWithNarayan07/drapexis-trail-frontend.git
   cd drapexis-trail-frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   # macOS / Linux
   cp .env.example .env.local

   # Windows (PowerShell)
   Copy-Item .env.example .env.local
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

5. **Production build verification**
   ```bash
   npm run build
   npm start
   ```

---

## Demo Scope & Limitations

Because this is a standalone frontend trial, the following features are mocked:

- **Authentication:** Role selection on `/account/login` switches portal views locally without JWT validation.
- **Payments:** Checkout simulates Razorpay sandbox confirmation without charging or calling a payment gateway.
- **Data Persistence:** Cart items, wishlist, and placed orders are stored in browser `localStorage`.
- **3D Assets:** The homepage uses lightweight React Three Fiber primitives; production `.glb`/`.gltf` product models are not included.

---

## License

© 2026 Drapexis · Built as a standalone frontend trial.
