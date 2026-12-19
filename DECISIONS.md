# Decisions

- The active workspace was empty; the project is created at `/mnt/data/drapexis-frontend`.
- Product identity is branded **Drapexis** based on the current project context.
- The frontend is a demo-first application. A typed REST client switches between mock and live mode with `NEXT_PUBLIC_USE_MOCK_API`.
- Role selection is exposed in the demo sign-in flow; it is a UX convenience, not authorization.
- Checkout uses a Razorpay-compatible sandbox placeholder unless public key and backend order-creation endpoint are configured. Never store secret keys in the browser.
- 3D scenes are intentionally lightweight CSS/Framer Motion compositions, with an optional lazy-loaded R3F scene scaffold; no external model assets were supplied.
- Demo persistence uses localStorage for cart, wishlist, selected role and reseller attribution. Production persistence and secure sessions belong to the backend.
- All eight categories share reusable templates but use distinct accent palettes and category-specific content.
- Dependency installation was attempted more than once but this environment could not resolve `registry.npmjs.org`; therefore the app could not be launched and the final Next.js build could not be verified here. This limitation is documented rather than claiming a successful build.
