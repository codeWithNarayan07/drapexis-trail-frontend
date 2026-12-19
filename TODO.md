# External dependencies / TODO

- Connect the production backend base URL and align endpoint contracts in `src/lib/api.ts`.
- Configure Razorpay sandbox public key and server-side order creation/signature verification. Do not expose Razorpay secret key.
- Supply approved product photography, category banners, seller documents, 3D GLB/GLTF assets and model-preview assets.
- Implement real email/SMS OTP, password reset, secure cookie sessions, authorization and file uploads in backend.
- Confirm tax, shipping, coupon, cancellation and return policies with business stakeholders.
- Replace demo localStorage with backend-backed customer/seller/reseller state.
- Add production analytics, monitoring, rate limiting and end-to-end tests.
- Run `npm install` and `npm run build` in a network-enabled environment; resolve any dependency/type/build issues surfaced there before deployment.
- Complete full backend-connected loading/error handling and persisted CRUD workflows for every portal screen.
- Add the remaining production details: multi-image gallery/true 360 viewer, fashion model assets, seller approval workflow, admin category/banner/offer/coupon CRUD, and order tracking/return eligibility.
