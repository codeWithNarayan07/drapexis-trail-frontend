# Drapexis — Phase 1 Frontend Brief

## Role and goal
Build a premium, responsive 3D e-commerce storefront and role-based portals for Infora Softwares Pvt. Ltd. Phase 1 MVP; backend is separate. Use mock API responses behind one typed client, then switch to real endpoints centrally.

## Stack
Next.js, React, TypeScript, Tailwind CSS, Three.js, React Three Fiber, Drei, GSAP, Framer Motion, Razorpay sandbox.

## Roles
ADMIN, SELLER, RESELLER, CUSTOMER. One login system and separate dashboards. Client route guards are UX-only; backend owns authorization.

## Public storefront
3D homepage with animated shopping/product elements, interactive promo banners and smooth motion. Sections: featured, trending, new arrivals, best sellers, special offers. Header with categories, search, login/register and cart. Eight themed category pages: Men's, Women's, Kids, Girls', Electronics, Home & Kitchen, Beauty & Personal Care, Footwear & Accessories. Listings include images, prices, discount, ratings, variants, stock, wishlist/cart/view; search, price/category filters and sorting. Product detail includes gallery/zoom, optional 3D rotation, description/specifications, size/colour, size chart, stock, seller, ratings, similar products, cart/buy actions and model preview where assets exist.

## Customer portal
Register/login/logout/forgot password, profile, addresses, wishlist, cart quantity/removal/stock/coupon/shipping totals, checkout with address and Razorpay sandbox, confirmation, orders/tracking/cancellation/returns.

## Seller portal
Pending-approval registration with business/contact/email/mobile/address/GSTIN/document; dashboard metrics; product create/edit with images/category/description/pricing/variants/inventory and approval status; assigned orders and status management.

## Reseller portal
Pending-approval registration; dashboard metrics, catalogue, reseller pricing and live estimated gross margin, copy/share links and WhatsApp, orders and earnings history. Label margins as estimates. Preserve reseller reference through browsing/cart/checkout.

## Admin portal
Dashboard metrics and sales overview. Manage customers, sellers, resellers, products, categories, orders, cancellations and returns. Manage banners, offers, featured products, category banners and coupons.

## Exclusions
No AI virtual try-on, AI assistant, image/voice search, AR, live shopping, reels or influencer features.

## Quality
Responsive mobile/tablet/desktop; loading/empty/error states; reusable components; typed API; validation; keyboard accessibility, alt text, contrast, reduced motion; lazy-load heavy 3D and static fallback for low-end/mobile.

## Deliverables
Working Next.js frontend, responsive pages, mock API layer, environment config and README.
