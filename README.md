# Drapexis — Frontend MVP

A responsive Next.js storefront and role-based marketplace demo for Infora Softwares. The app is mock-first and keeps backend integration behind a typed API client.

## Run locally

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000. For a production build use `npm run build` and `npm start`.

## Demo routes

- `/` — editorial 3D-inspired storefront
- `/category/mens`, `/category/womens`, `/category/kids`, `/category/girls`, `/category/electronics`, `/category/home-kitchen`, `/category/beauty`, `/category/footwear-accessories`
- `/product/<slug>` — product details
- `/account/login`, `/account/register`, `/account/forgot-password`
- `/cart`, `/checkout`, `/orders`, `/wishlist`
- `/portal/customer`, `/portal/seller`, `/portal/reseller`, `/portal/admin`

## Folder structure

- `src/app` — Next.js App Router pages and global styles
- `src/components` — storefront, product, cart and portal UI
- `src/data/mock.ts` — typed demo catalog, categories and orders
- `src/lib/api.ts` — single typed API client and mock/live switch
- `src/types` — shared domain types

## Backend connection

Set `NEXT_PUBLIC_USE_MOCK_API=false` and `NEXT_PUBLIC_API_BASE_URL` in `.env.local`. Extend `src/lib/api.ts` endpoint paths and request/response types to match the backend contract. The client sends credentials with requests. Use secure HTTP-only cookies and enforce authorization on the backend; client-side role routing is only a UX layer.

## Razorpay sandbox

The checkout currently completes a clearly labelled local demo order and does not process payment. For sandbox integration, configure `NEXT_PUBLIC_RAZORPAY_KEY_ID`, create the order on the backend, load Razorpay Checkout, and verify the payment signature server-side. Never expose the Razorpay secret key in the frontend.

## Demo persistence

Cart, wishlist, demo orders, selected role and reseller attribution are designed for localStorage. Replace this with authenticated API state before production. Reseller references should be captured from `?ref=<code>` and sent to the backend during cart and order creation.

## Quality notes

The homepage has a lightweight lazy-loaded React Three Fiber scene with capped pixel ratio and CSS fallback. Reduced-motion preferences are respected. No AI features are included. External product photography and real GLB assets are placeholders; see `TODO.md`.
