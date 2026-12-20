"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SellerApplication } from "@/components/seller-auth";
import type { ResellerAccount } from "@/components/reseller-auth";
import { syncOrderStatusEverywhere } from "@/lib/order-flow";

type AdminSection =
  | "dashboard"
  | "customers"
  | "sellers"
  | "resellers"
  | "products"
  | "orders"
  | "website";

type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  active: boolean;
  joinedAt: string;
  orders: { id: string; date: string; total: number; status: string }[];
};

type AdminProduct = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  discountPrice?: number;
  stock: number;
  images: string[];
  approvalStatus: "APPROVED" | "PENDING" | "REJECTED";
  active?: boolean;
  sellerName?: string;
};

type AdminOrder = {
  id: string;
  date: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  sellerName: string;
  resellerRef?: string;
  itemsSummary: string;
  total: number;
  status:
    | "PENDING"
    | "CONFIRMED"
    | "PROCESSING"
    | "PACKED"
    | "SHIPPED"
    | "OUT_FOR_DELIVERY"
    | "DELIVERED"
    | "CANCELLED"
    | "RETURN_REQUESTED";
  returnReason?: string;
};

type BannerItem = {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  active: boolean;
};
type PromoOffer = {
  id: string;
  label: string;
  detail: string;
  active: boolean;
};
type CategoryBanner = {
  id: string;
  category: string;
  headline: string;
  active: boolean;
};
type CouponItem = {
  id: string;
  code: string;
  discountPct: number;
  minOrder: number;
  active: boolean;
};

const ADMIN_SESSION_KEY = "drapexis-admin-session";
const CUSTOMERS_KEY = "drapexis-admin-customers";
const PRODUCTS_KEY = "drapexis-seller-products";
const CATEGORIES_KEY = "drapexis-admin-categories";
const ORDERS_KEY = "drapexis-admin-orders";
const WEBSITE_KEY = "drapexis-admin-website";

const INITIAL_CUSTOMERS: AdminCustomer[] = [
  {
    id: "CUS-101",
    name: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    phone: "+91 98765 43210",
    city: "Bengaluru, KA",
    active: true,
    joinedAt: "10 Dec 2026",
    orders: [
      { id: "ORD-8821", date: "20 Dec 2026", total: 5798, status: "CONFIRMED" },
      { id: "ORD-8710", date: "08 Dec 2026", total: 2499, status: "DELIVERED" },
    ],
  },
  {
    id: "CUS-102",
    name: "Meera Nair",
    email: "meera.nair@example.com",
    phone: "+91 98450 11223",
    city: "Bengaluru, KA",
    active: true,
    joinedAt: "12 Dec 2026",
    orders: [
      { id: "ORD-8819", date: "19 Dec 2026", total: 4999, status: "SHIPPED" },
    ],
  },
  {
    id: "CUS-103",
    name: "Rohan Verma",
    email: "rohan.verma@example.com",
    phone: "+91 99001 44556",
    city: "Pune, MH",
    active: false,
    joinedAt: "02 Dec 2026",
    orders: [
      {
        id: "ORD-8790",
        date: "15 Dec 2026",
        total: 2899,
        status: "RETURN_REQUESTED",
      },
    ],
  },
];

const INITIAL_CATEGORIES = [
  "Men's",
  "Women's",
  "Kids",
  "Girls'",
  "Electronics",
  "Footwear",
  "Accessories",
  "Beauty",
];

const INITIAL_PRODUCTS: AdminProduct[] = [
  {
    id: "PRD-101",
    name: "Tailored Linen Overshirt",
    category: "Men's",
    description:
      "Breathable European flax linen overshirt with corozo buttons.",
    price: 3499,
    discountPrice: 2899,
    stock: 24,
    images: ["linen-overshirt.jpg"],
    approvalStatus: "APPROVED",
    active: true,
    sellerName: "Atelier Loom Pvt. Ltd.",
  },
  {
    id: "PRD-102",
    name: "Structured Silk Midi Dress",
    category: "Women's",
    description: "Bias-cut mulberry silk midi dress with concealed side zip.",
    price: 5999,
    discountPrice: 4999,
    stock: 14,
    images: ["silk-midi-dress.jpg"],
    approvalStatus: "APPROVED",
    active: true,
    sellerName: "Atelier Loom Pvt. Ltd.",
  },
  {
    id: "PRD-103",
    name: "Minimalist Leather Chelsea Boot",
    category: "Footwear",
    description: "Full-grain calfskin boot with Blake-stitched rubber sole.",
    price: 7499,
    stock: 9,
    images: ["chelsea-boot.jpg"],
    approvalStatus: "PENDING",
    active: true,
    sellerName: "Demo Business",
  },
];

const INITIAL_ORDERS: AdminOrder[] = [
  {
    id: "ORD-8821",
    date: "20 Dec 2026",
    customerName: "Aarav Sharma",
    customerEmail: "aarav.sharma@example.com",
    customerPhone: "+91 98765 43210",
    shippingAddress: "42 Indiranagar 100ft Rd, Bengaluru 560038",
    sellerName: "Demo Business",
    resellerRef: "RSL-1042 (Priya Resells)",
    itemsSummary: "Tailored Linen Overshirt × 2",
    total: 5798,
    status: "CONFIRMED",
  },
  {
    id: "ORD-8819",
    date: "19 Dec 2026",
    customerName: "Meera Nair",
    customerEmail: "meera.nair@example.com",
    customerPhone: "+91 98450 11223",
    shippingAddress: "18 Lavelle Road, Bengaluru 560001",
    sellerName: "Atelier Loom Pvt. Ltd.",
    itemsSummary: "Structured Silk Midi Dress × 1",
    total: 4999,
    status: "SHIPPED",
  },
  {
    id: "ORD-8790",
    date: "15 Dec 2026",
    customerName: "Rohan Verma",
    customerEmail: "rohan.verma@example.com",
    customerPhone: "+91 99001 44556",
    shippingAddress: "Koramangala 4th Block, Bengaluru 560034",
    sellerName: "Demo Business",
    resellerRef: "RSL-1042 (Priya Resells)",
    itemsSummary: "Tailored Linen Overshirt × 1",
    total: 2899,
    status: "RETURN_REQUESTED",
    returnReason: "Size or fit issue",
  },
  {
    id: "ORD-8710",
    date: "08 Dec 2026",
    customerName: "Aarav Sharma",
    customerEmail: "aarav.sharma@example.com",
    customerPhone: "+91 98765 43210",
    shippingAddress: "42 Indiranagar 100ft Rd, Bengaluru 560038",
    sellerName: "Atelier Loom Pvt. Ltd.",
    itemsSummary: "Heavyweight Cotton Tee × 2",
    total: 2499,
    status: "DELIVERED",
  },
];

const INITIAL_WEBSITE = {
  banners: [
    {
      id: "BNR-1",
      title: "Winter Atelier Edit '26",
      subtitle: "Tailored outerwear & 3D showroom previews",
      cta: "Explore Edit",
      active: true,
    },
    {
      id: "BNR-2",
      title: "Drapexis Reseller Network",
      subtitle: "Zero-inventory fashion reselling across India",
      cta: "Join Now",
      active: true,
    },
  ] as BannerItem[],
  offers: [
    {
      id: "OFR-1",
      label: "Free Express Shipping",
      detail: "On all prepaid orders above ₹2,499",
      active: true,
    },
    {
      id: "OFR-2",
      label: "New Season 10% Off",
      detail: "Use WELCOME10 at checkout",
      active: true,
    },
  ] as PromoOffer[],
  featuredProductIds: ["PRD-101", "PRD-102"] as string[],
  categoryBanners: [
    {
      id: "CB-1",
      category: "Men's",
      headline: "Architectural Tailoring & Linen",
      active: true,
    },
    {
      id: "CB-2",
      category: "Women's",
      headline: "Fluid Silk & Evening Silhouettes",
      active: true,
    },
    {
      id: "CB-3",
      category: "Footwear",
      headline: "Hand-Finished Calfskin Staples",
      active: true,
    },
  ] as CategoryBanner[],
  coupons: [
    {
      id: "CPN-1",
      code: "WELCOME10",
      discountPct: 10,
      minOrder: 999,
      active: true,
    },
    {
      id: "CPN-2",
      code: "WINTER15",
      discountPct: 15,
      minOrder: 2999,
      active: true,
    },
  ] as CouponItem[],
};

export function AdminPortalPage({
  section = "dashboard",
}: {
  section?: string;
}) {
  const [authed, setAuthed] = useState(false);
  const [checked, setChecked] = useState(false);

  const [loginEmail, setLoginEmail] = useState("admin@drapexis.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    setAuthed(localStorage.getItem(ADMIN_SESSION_KEY) === "true");
    setChecked(true);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      loginEmail.trim().toLowerCase() === "admin@drapexis.com" &&
      loginPassword === "Admin@123"
    ) {
      await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "ADMIN", email: loginEmail.trim() }),
      });
      localStorage.setItem(ADMIN_SESSION_KEY, "true");
      setAuthed(true);
      setLoginError("");
    } else {
      setLoginError(
        "Invalid admin credentials. Demo: admin@drapexis.com / Admin@123",
      );
    }
  };

  if (!checked) return null;

  if (!authed) {
    return (
      <div style={{ minHeight: "100vh", background: "#FAF8F5" }}>
        <header
          style={{ background: "#121212", color: "#F5F3EF", padding: "16px 0" }}
        >
          <div
            className="wrap"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Link
              href="/"
              className="brand"
              style={{ color: "#F5F3EF", fontSize: 22 }}
            >
              Drape<span>xis</span>{" "}
              <span
                style={{
                  fontSize: 10,
                  letterSpacing: ".18em",
                  textTransform: "uppercase",
                  color: "#C8A97E",
                  marginLeft: 8,
                }}
              >
                Admin Control
              </span>
            </Link>
            <Link
              href="/"
              style={{ fontSize: 11, color: "rgba(245,243,239,.7)" }}
            >
              ← Back to Storefront
            </Link>
          </div>
        </header>

        <main className="wrap" style={{ padding: "64px 0", maxWidth: 460 }}>
          <div className="panel" style={{ padding: 32 }}>
            <span className="eyebrow">Restricted Access</span>
            <h1
              className="serif"
              style={{ fontSize: 34, fontWeight: 400, margin: "8px 0 8px" }}
            >
              Admin Portal Sign In
            </h1>
            <p className="muted" style={{ fontSize: 12, marginBottom: 20 }}>
              Demo credentials: <strong>admin@drapexis.com</strong> /{" "}
              <strong>Admin@123</strong>
            </p>

            {loginError && (
              <div
                style={{
                  padding: "10px 12px",
                  background: "#F6E4E4",
                  color: "#8E262E",
                  fontSize: 12,
                  marginBottom: 14,
                }}
              >
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} style={{ display: "grid", gap: 14 }}>
              <div>
                <label className="field-label" style={{ marginTop: 0 }}>
                  Admin Email
                </label>
                <input
                  type="email"
                  className="field"
                  style={{ width: "100%" }}
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="field-label" style={{ marginTop: 0 }}>
                  Password
                </label>
                <input
                  type="password"
                  className="field"
                  style={{ width: "100%" }}
                  placeholder="Enter Admin@123"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn" style={{ marginTop: 6 }}>
                Sign In to Admin Panel
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <AdminControlPanel
      initialSection={section}
      onSignOut={async () => {
        await fetch("/api/auth/session", { method: "DELETE" });
        localStorage.removeItem(ADMIN_SESSION_KEY);
        setAuthed(false);
        window.location.href = "/account/login";
      }}
    />
  );
}

function AdminControlPanel({
  initialSection,
  onSignOut,
}: {
  initialSection: string;
  onSignOut: () => void;
}) {
  const validTabs: AdminSection[] = [
    "dashboard",
    "customers",
    "sellers",
    "resellers",
    "products",
    "orders",
    "website",
  ];
  const [tab, setTab] = useState<AdminSection>(
    validTabs.includes(initialSection as AdminSection)
      ? (initialSection as AdminSection)
      : "dashboard",
  );

  const [customers, setCustomers] =
    useState<AdminCustomer[]>(INITIAL_CUSTOMERS);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null,
  );

  const [sellers, setSellers] = useState<SellerApplication[]>([]);
  const [sellerDisabled, setSellerDisabled] = useState<Record<string, boolean>>(
    {},
  );
  const [selectedSellerId, setSelectedSellerId] = useState<string | null>(null);

  const [resellers, setResellers] = useState<ResellerAccount[]>([]);
  const [resellerDisabled, setResellerDisabled] = useState<
    Record<string, boolean>
  >({});
  const [selectedResellerId, setSelectedResellerId] = useState<string | null>(
    null,
  );

  const [products, setProducts] = useState<AdminProduct[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<string[]>(INITIAL_CATEGORIES);
  const [newCategory, setNewCategory] = useState("");

  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [pName, setPName] = useState("");
  const [pCat, setPCat] = useState(INITIAL_CATEGORIES[0]);
  const [pPrice, setPPrice] = useState("");
  const [pDiscount, setPDiscount] = useState("");
  const [pStock, setPStock] = useState("20");
  const [pDesc, setPDesc] = useState("");
  const [pImages, setPImages] = useState<string[]>([]);

  const [orders, setOrders] = useState<AdminOrder[]>(INITIAL_ORDERS);
  const [orderFilter, setOrderFilter] = useState<
    "ALL" | "PENDING" | "COMPLETED" | "RETURNS"
  >("ALL");

  const [website, setWebsite] = useState(INITIAL_WEBSITE);
  const [newBannerTitle, setNewBannerTitle] = useState("");
  const [newBannerSub, setNewBannerSub] = useState("");
  const [newOfferLabel, setNewOfferLabel] = useState("");
  const [newOfferDetail, setNewOfferDetail] = useState("");
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponPct, setNewCouponPct] = useState("10");
  const [newCouponMin, setNewCouponMin] = useState("999");

  useEffect(() => {
    try {
      const c = JSON.parse(localStorage.getItem(CUSTOMERS_KEY) || "null");
      if (Array.isArray(c) && c.length) setCustomers(c);

      const s = JSON.parse(
        localStorage.getItem("drapexis-seller-applications") || "[]",
      );
      if (Array.isArray(s)) setSellers(s);

      const r = JSON.parse(
        localStorage.getItem("drapexis-reseller-accounts") || "[]",
      );
      if (Array.isArray(r)) setResellers(r);

      const p = JSON.parse(localStorage.getItem(PRODUCTS_KEY) || "null");
      if (Array.isArray(p) && p.length) setProducts(p);

      const cats = JSON.parse(localStorage.getItem(CATEGORIES_KEY) || "null");
      if (Array.isArray(cats) && cats.length) setCategories(cats);

      const o = JSON.parse(localStorage.getItem(ORDERS_KEY) || "null");
      if (Array.isArray(o) && o.length) setOrders(o);

      const w = JSON.parse(localStorage.getItem(WEBSITE_KEY) || "null");
      if (w && w.banners) setWebsite(w);
    } catch {
      // keep defaults
    }
  }, []);

  const persistCustomers = (next: AdminCustomer[]) => {
    setCustomers(next);
    localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(next));
  };

  const persistSellers = (next: SellerApplication[]) => {
    setSellers(next);
    localStorage.setItem("drapexis-seller-applications", JSON.stringify(next));
  };

  const persistResellers = (next: ResellerAccount[]) => {
    setResellers(next);
    localStorage.setItem("drapexis-reseller-accounts", JSON.stringify(next));
  };

  const persistProducts = (next: AdminProduct[]) => {
    setProducts(next);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(next));
  };

  const persistCategories = (next: string[]) => {
    setCategories(next);
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(next));
  };

  const persistOrders = (next: AdminOrder[]) => {
    setOrders(next);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
  };

  const persistWebsite = (next: typeof INITIAL_WEBSITE) => {
    setWebsite(next);
    localStorage.setItem(WEBSITE_KEY, JSON.stringify(next));
  };

  const pendingOrdersCount = orders.filter(
    (o) => o.status !== "DELIVERED" && o.status !== "CANCELLED",
  ).length;
  const completedOrdersCount = orders.filter(
    (o) => o.status === "DELIVERED",
  ).length;
  const grossSales = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + o.total, 0);
  const completedRevenue = orders
    .filter((o) => o.status === "DELIVERED")
    .reduce((sum, o) => sum + o.total, 0);

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Number(pPrice);
    const numDiscount = pDiscount.trim() ? Number(pDiscount) : undefined;
    const numStock = Math.max(0, Number(pStock) || 0);
    if (!pName.trim() || !numPrice) return;

    if (editingProdId) {
      persistProducts(
        products.map((p) =>
          p.id === editingProdId
            ? {
                ...p,
                name: pName.trim(),
                category: pCat,
                description: pDesc.trim(),
                price: numPrice,
                discountPrice: numDiscount,
                stock: numStock,
                images: pImages.length ? pImages : p.images,
              }
            : p,
        ),
      );
    } else {
      persistProducts([
        {
          id: `PRD-${Date.now().toString().slice(-4)}`,
          name: pName.trim(),
          category: pCat,
          description: pDesc.trim(),
          price: numPrice,
          discountPrice: numDiscount,
          stock: numStock,
          images: pImages.length ? pImages : ["admin-upload.jpg"],
          approvalStatus: "APPROVED",
          active: true,
          sellerName: "Drapexis Direct",
        },
        ...products,
      ]);
    }
    setEditingProdId(null);
    setPName("");
    setPPrice("");
    setPDiscount("");
    setPStock("20");
    setPDesc("");
    setPImages([]);
  };

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === "PENDING")
      return o.status !== "DELIVERED" && o.status !== "CANCELLED";
    if (orderFilter === "COMPLETED") return o.status === "DELIVERED";
    if (orderFilter === "RETURNS")
      return o.status === "RETURN_REQUESTED" || o.status === "CANCELLED";
    return true;
  });

  const nav: { key: AdminSection; label: string }[] = [
    { key: "dashboard", label: "6.1 Admin Dashboard" },
    { key: "customers", label: `6.2 Customers (${customers.length})` },
    { key: "sellers", label: `6.3 Sellers (${sellers.length})` },
    { key: "resellers", label: `6.4 Resellers (${resellers.length})` },
    { key: "products", label: `6.5 Products (${products.length})` },
    { key: "orders", label: `6.6 Orders (${orders.length})` },
    { key: "website", label: "6.7 Website & Offers" },
  ];

  return (
    <div className="portal-shell">
      <aside className="portal-side">
        <Link
          href="/"
          className="brand"
          style={{ color: "#F5F3EF", fontSize: 24 }}
        >
          Drape<span>xis</span>
        </Link>
        <h3
          className="eyebrow"
          style={{ color: "#C8A97E", margin: "26px 8px 6px" }}
        >
          Admin Control Panel
        </h3>
        <div style={{ fontSize: 11, color: "#7ED99A", margin: "0 8px 18px" }}>
          ● admin@drapexis.com
        </div>

        {nav.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "10px 12px",
              marginBottom: 4,
              border: 0,
              cursor: "pointer",
              fontSize: 12,
              background:
                tab === item.key ? "rgba(200,169,126,.16)" : "transparent",
              color: tab === item.key ? "#C8A97E" : "#F5F3EF",
            }}
          >
            {item.label}
          </button>
        ))}

        <button
          type="button"
          className="btn btn-outline"
          style={{
            width: "100%",
            marginTop: 26,
            padding: "10px 14px",
            fontSize: 10,
            color: "#F5F3EF",
            borderColor: "rgba(245,243,239,.25)",
          }}
          onClick={onSignOut}
        >
          Sign out ↗
        </button>
      </aside>

      <main className="portal-main">
        <div className="eyebrow">Admin Control Panel / {tab}</div>
        <h1
          className="serif"
          style={{ fontSize: 38, fontWeight: 400, margin: "8px 0 24px" }}
        >
          {nav.find((n) => n.key === tab)?.label}
        </h1>

        {/* ================= 6.1 ADMIN DASHBOARD ================= */}
        {tab === "dashboard" && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: 14,
              }}
            >
              {[
                { label: "Total Customers", value: customers.length },
                { label: "Total Sellers", value: sellers.length },
                { label: "Total Resellers", value: resellers.length },
                { label: "Total Products", value: products.length },
                { label: "Total Orders", value: orders.length },
                { label: "Pending Orders", value: pendingOrdersCount },
                { label: "Completed Orders", value: completedOrdersCount },
              ].map((s) => (
                <div key={s.label} className="panel" style={{ padding: 20 }}>
                  <div className="eyebrow" style={{ fontSize: 10 }}>
                    {s.label}
                  </div>
                  <div className="serif" style={{ fontSize: 30, marginTop: 8 }}>
                    {s.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="panel" style={{ padding: 24, marginTop: 20 }}>
              <span className="eyebrow">Basic Sales Overview</span>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: 16,
                  marginTop: 14,
                }}
              >
                <div>
                  <div className="muted" style={{ fontSize: 11 }}>
                    Gross Marketplace Sales
                  </div>
                  <div className="serif" style={{ fontSize: 28, marginTop: 4 }}>
                    ₹{grossSales.toLocaleString("en-IN")}
                  </div>
                </div>
                <div>
                  <div className="muted" style={{ fontSize: 11 }}>
                    Completed Order Revenue
                  </div>
                  <div
                    className="serif"
                    style={{ fontSize: 28, marginTop: 4, color: "#2A6B41" }}
                  >
                    ₹{completedRevenue.toLocaleString("en-IN")}
                  </div>
                </div>
                <div>
                  <div className="muted" style={{ fontSize: 11 }}>
                    Pending Seller / Product Approvals
                  </div>
                  <div
                    className="serif"
                    style={{ fontSize: 28, marginTop: 4, color: "#7A5B32" }}
                  >
                    {sellers.filter((s) => s.status === "PENDING").length +
                      products.filter((p) => p.approvalStatus === "PENDING")
                        .length}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ================= 6.2 CUSTOMER MANAGEMENT ================= */}
        {tab === "customers" && (
          <div style={{ display: "grid", gap: 14 }}>
            {customers.map((c) => (
              <article key={c.id} className="panel" style={{ padding: 20 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <span className="eyebrow">
                      {c.id} · Joined {c.joinedAt}
                    </span>
                    <h3
                      style={{ fontSize: 17, fontWeight: 600, margin: "4px 0" }}
                    >
                      {c.name}
                    </h3>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {c.email} · {c.phone} · {c.city}
                    </div>
                  </div>
                  <span
                    className="pill"
                    style={{
                      background: c.active ? "#E3F2E8" : "#F6E4E4",
                      color: c.active ? "#2A6B41" : "#8E262E",
                    }}
                  >
                    {c.active ? "ACTIVE" : "DEACTIVATED"}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    marginTop: 14,
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: "7px 12px", fontSize: 10 }}
                    onClick={() =>
                      persistCustomers(
                        customers.map((item) =>
                          item.id === c.id
                            ? { ...item, active: !item.active }
                            : item,
                        ),
                      )
                    }
                  >
                    {c.active ? "Deactivate Account" : "Activate Account"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: "7px 12px", fontSize: 10 }}
                    onClick={() =>
                      setSelectedCustomerId(
                        selectedCustomerId === c.id ? null : c.id,
                      )
                    }
                  >
                    {selectedCustomerId === c.id
                      ? "Hide Orders"
                      : `View Orders (${c.orders.length})`}
                  </button>
                </div>

                {selectedCustomerId === c.id && (
                  <div
                    style={{
                      marginTop: 14,
                      padding: 12,
                      background: "#FAF8F5",
                      border: "1px solid var(--line)",
                      fontSize: 12,
                    }}
                  >
                    <strong>Customer Orders:</strong>
                    {c.orders.map((o) => (
                      <div key={o.id} style={{ marginTop: 6 }}>
                        {o.id} · {o.date} · ₹{o.total.toLocaleString("en-IN")} ·{" "}
                        <strong>{o.status}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {/* ================= 6.3 SELLER MANAGEMENT ================= */}
        {tab === "sellers" && (
          <div style={{ display: "grid", gap: 14 }}>
            {sellers.length === 0 ? (
              <div className="panel" style={{ padding: 24 }}>
                <p className="muted" style={{ fontSize: 13 }}>
                  No seller registrations yet. Register one at{" "}
                  <Link
                    href="/seller/register"
                    style={{ textDecoration: "underline" }}
                  >
                    /seller/register
                  </Link>
                  .
                </p>
              </div>
            ) : (
              sellers.map((s) => {
                const isSuspended = Boolean(sellerDisabled[s.id]);
                const sellerProds = products.filter(
                  (p) =>
                    (p.sellerName || "").toLowerCase() ===
                    s.businessName.toLowerCase(),
                );
                return (
                  <article key={s.id} className="panel" style={{ padding: 20 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <span className="eyebrow">
                          {s.id} · {s.submittedAt}
                        </span>
                        <h3
                          style={{
                            fontSize: 17,
                            fontWeight: 600,
                            margin: "4px 0",
                          }}
                        >
                          {s.businessName}
                        </h3>
                        <div className="muted" style={{ fontSize: 12 }}>
                          {s.contactPerson} · {s.email} · {s.mobile}
                        </div>
                        <div
                          className="muted"
                          style={{ fontSize: 12, marginTop: 3 }}
                        >
                          {s.businessAddress}{" "}
                          {s.gstin ? `· GSTIN: ${s.gstin}` : ""}
                        </div>
                      </div>
                      <span
                        className="pill"
                        style={{
                          background: isSuspended
                            ? "#F6E4E4"
                            : s.status === "APPROVED"
                              ? "#E3F2E8"
                              : "#F4ECDD",
                          color: isSuspended
                            ? "#8E262E"
                            : s.status === "APPROVED"
                              ? "#2A6B41"
                              : "#7A5B32",
                        }}
                      >
                        {isSuspended ? "SUSPENDED" : s.status}
                      </span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        marginTop: 14,
                        flexWrap: "wrap",
                      }}
                    >
                      {s.status !== "APPROVED" && (
                        <button
                          type="button"
                          className="btn"
                          style={{ padding: "7px 12px", fontSize: 10 }}
                          onClick={() =>
                            persistSellers(
                              sellers.map((x) =>
                                x.id === s.id
                                  ? { ...x, status: "APPROVED" }
                                  : x,
                              ),
                            )
                          }
                        >
                          Approve Seller
                        </button>
                      )}
                      {s.status !== "REJECTED" && (
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "7px 12px", fontSize: 10 }}
                          onClick={() =>
                            persistSellers(
                              sellers.map((x) =>
                                x.id === s.id
                                  ? { ...x, status: "REJECTED" }
                                  : x,
                              ),
                            )
                          }
                        >
                          Reject Seller
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: "7px 12px", fontSize: 10 }}
                        onClick={() =>
                          setSellerDisabled((prev) => ({
                            ...prev,
                            [s.id]: !prev[s.id],
                          }))
                        }
                      >
                        {isSuspended ? "Reactivate Seller" : "Suspend Seller"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: "7px 12px", fontSize: 10 }}
                        onClick={() =>
                          setSelectedSellerId(
                            selectedSellerId === s.id ? null : s.id,
                          )
                        }
                      >
                        {selectedSellerId === s.id
                          ? "Hide Profile & Products"
                          : "View Profile & Products"}
                      </button>
                    </div>

                    {selectedSellerId === s.id && (
                      <div
                        style={{
                          marginTop: 14,
                          padding: 12,
                          background: "#FAF8F5",
                          border: "1px solid var(--line)",
                          fontSize: 12,
                        }}
                      >
                        <div>
                          <strong>Documents:</strong>{" "}
                          {s.documents
                            .map((d) => `${d.docType} (${d.fileName})`)
                            .join(", ")}
                        </div>
                        <div style={{ marginTop: 8 }}>
                          <strong>
                            Seller Products ({sellerProds.length}):
                          </strong>{" "}
                          {sellerProds.length
                            ? sellerProds
                                .map((p) => `${p.name} [${p.approvalStatus}]`)
                                .join(", ")
                            : "No matched products yet (manage all in 6.5 Products)."}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* ================= 6.4 RESELLER MANAGEMENT ================= */}
        {tab === "resellers" && (
          <div style={{ display: "grid", gap: 14 }}>
            {resellers.length === 0 ? (
              <div className="panel" style={{ padding: 24 }}>
                <p className="muted" style={{ fontSize: 13 }}>
                  No reseller registrations yet. Register one at{" "}
                  <Link
                    href="/reseller/register"
                    style={{ textDecoration: "underline" }}
                  >
                    /reseller/register
                  </Link>
                  .
                </p>
              </div>
            ) : (
              resellers.map((r) => {
                const isDeactivated = Boolean(resellerDisabled[r.id]);
                const attributedOrders = orders.filter((o) => o.resellerRef);
                const resellerSales = attributedOrders.reduce(
                  (s, o) => s + o.total,
                  0,
                );

                return (
                  <article key={r.id} className="panel" style={{ padding: 20 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <span className="eyebrow">
                          {r.id} · {r.submittedAt}
                        </span>
                        <h3
                          style={{
                            fontSize: 17,
                            fontWeight: 600,
                            margin: "4px 0",
                          }}
                        >
                          {r.fullName}
                        </h3>
                        <div className="muted" style={{ fontSize: 12 }}>
                          {r.email} · {r.mobile} · {r.address}
                        </div>
                      </div>
                      <span
                        className="pill"
                        style={{
                          background: isDeactivated
                            ? "#F6E4E4"
                            : r.status === "APPROVED"
                              ? "#E3F2E8"
                              : "#F4ECDD",
                          color: isDeactivated
                            ? "#8E262E"
                            : r.status === "APPROVED"
                              ? "#2A6B41"
                              : "#7A5B32",
                        }}
                      >
                        {isDeactivated ? "DEACTIVATED" : r.status}
                      </span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        marginTop: 14,
                        flexWrap: "wrap",
                      }}
                    >
                      {r.status !== "APPROVED" && (
                        <button
                          type="button"
                          className="btn"
                          style={{ padding: "7px 12px", fontSize: 10 }}
                          onClick={() =>
                            persistResellers(
                              resellers.map((x) =>
                                x.id === r.id
                                  ? { ...x, status: "APPROVED" }
                                  : x,
                              ),
                            )
                          }
                        >
                          Approve Reseller
                        </button>
                      )}
                      {r.status !== "REJECTED" && (
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "7px 12px", fontSize: 10 }}
                          onClick={() =>
                            persistResellers(
                              resellers.map((x) =>
                                x.id === r.id
                                  ? { ...x, status: "REJECTED" }
                                  : x,
                              ),
                            )
                          }
                        >
                          Reject
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: "7px 12px", fontSize: 10 }}
                        onClick={() =>
                          setResellerDisabled((prev) => ({
                            ...prev,
                            [r.id]: !prev[r.id],
                          }))
                        }
                      >
                        {isDeactivated
                          ? "Activate Account"
                          : "Deactivate Account"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: "7px 12px", fontSize: 10 }}
                        onClick={() =>
                          setSelectedResellerId(
                            selectedResellerId === r.id ? null : r.id,
                          )
                        }
                      >
                        {selectedResellerId === r.id
                          ? "Hide Sales Info"
                          : "View Shared & Sales Info"}
                      </button>
                    </div>

                    {selectedResellerId === r.id && (
                      <div
                        style={{
                          marginTop: 14,
                          padding: 12,
                          background: "#FAF8F5",
                          border: "1px solid var(--line)",
                          fontSize: 12,
                        }}
                      >
                        <div>
                          <strong>Attributed Orders:</strong>{" "}
                          {attributedOrders.length}
                        </div>
                        <div style={{ marginTop: 4 }}>
                          <strong>Basic Reseller Sales:</strong> ₹
                          {resellerSales.toLocaleString("en-IN")}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* ================= 6.5 PRODUCT MANAGEMENT ================= */}
        {tab === "products" && (
          <>
            <div className="panel" style={{ padding: 20, marginBottom: 18 }}>
              <span className="eyebrow">Product Categories</span>
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                  margin: "10px 0 12px",
                }}
              >
                {categories.map((cat) => (
                  <span
                    key={cat}
                    className="pill"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    {cat}
                    <button
                      type="button"
                      onClick={() =>
                        persistCategories(categories.filter((c) => c !== cat))
                      }
                      style={{
                        border: 0,
                        background: "transparent",
                        cursor: "pointer",
                        fontSize: 11,
                      }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, maxWidth: 360 }}>
                <input
                  className="field"
                  style={{ flex: 1 }}
                  placeholder="New category name"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: "8px 12px", fontSize: 10 }}
                  onClick={() => {
                    if (
                      newCategory.trim() &&
                      !categories.includes(newCategory.trim())
                    ) {
                      persistCategories([...categories, newCategory.trim()]);
                      setNewCategory("");
                    }
                  }}
                >
                  Add Category
                </button>
              </div>
            </div>

            <form
              onSubmit={handleSaveProduct}
              className="panel"
              style={{ padding: 22, marginBottom: 20 }}
            >
              <span className="eyebrow">
                {editingProdId ? `Edit ${editingProdId}` : "Add New Product"}
              </span>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: 12,
                  marginTop: 12,
                }}
              >
                <input
                  className="field"
                  placeholder="Product Name *"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  required
                />
                <select
                  className="field"
                  value={pCat}
                  onChange={(e) => setPCat(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  className="field"
                  placeholder="Price (₹) *"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  required
                />
                <input
                  type="number"
                  className="field"
                  placeholder="Discount Price (₹)"
                  value={pDiscount}
                  onChange={(e) => setPDiscount(e.target.value)}
                />
                <input
                  type="number"
                  className="field"
                  placeholder="Stock"
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  required
                />
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ fontSize: 11, alignSelf: "center" }}
                  onChange={(e) =>
                    setPImages(
                      Array.from(e.target.files || []).map((f) => f.name),
                    )
                  }
                />
              </div>
              <textarea
                className="field"
                style={{ width: "100%", marginTop: 12, minHeight: 60 }}
                placeholder="Product description"
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
              />
              <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                <button type="submit" className="btn">
                  {editingProdId ? "Update Product" : "Add Product"}
                </button>
                {editingProdId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setEditingProdId(null)}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div style={{ display: "grid", gap: 14 }}>
              {products.map((p) => (
                <article key={p.id} className="panel" style={{ padding: 18 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <span className="eyebrow">
                        {p.id} · {p.category} · {p.sellerName || "Seller"}
                      </span>
                      <h3
                        style={{
                          fontSize: 16,
                          fontWeight: 600,
                          margin: "4px 0",
                        }}
                      >
                        {p.name}
                      </h3>
                      <div style={{ fontSize: 12 }}>
                        ₹{(p.discountPrice || p.price).toLocaleString("en-IN")}{" "}
                        {p.discountPrice && (
                          <span
                            className="muted"
                            style={{ textDecoration: "line-through" }}
                          >
                            ₹{p.price}
                          </span>
                        )}
                        {" · "}Stock: <strong>{p.stock}</strong>
                      </div>
                    </div>
                    <span
                      className="pill"
                      style={{
                        background:
                          p.active === false
                            ? "#F6E4E4"
                            : p.approvalStatus === "APPROVED"
                              ? "#E3F2E8"
                              : "#F4ECDD",
                        color:
                          p.active === false
                            ? "#8E262E"
                            : p.approvalStatus === "APPROVED"
                              ? "#2A6B41"
                              : "#7A5B32",
                      }}
                    >
                      {p.active === false ? "DEACTIVATED" : p.approvalStatus}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      flexWrap: "wrap",
                      marginTop: 12,
                    }}
                  >
                    {p.approvalStatus !== "APPROVED" && (
                      <button
                        type="button"
                        className="btn"
                        style={{ padding: "6px 12px", fontSize: 10 }}
                        onClick={() =>
                          persistProducts(
                            products.map((x) =>
                              x.id === p.id
                                ? { ...x, approvalStatus: "APPROVED" }
                                : x,
                            ),
                          )
                        }
                      >
                        Approve Product
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "6px 12px", fontSize: 10 }}
                      onClick={() => {
                        setEditingProdId(p.id);
                        setPName(p.name);
                        setPCat(p.category);
                        setPPrice(String(p.price));
                        setPDiscount(
                          p.discountPrice ? String(p.discountPrice) : "",
                        );
                        setPStock(String(p.stock));
                        setPDesc(p.description);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "6px 12px", fontSize: 10 }}
                      onClick={() =>
                        persistProducts(
                          products.map((x) =>
                            x.id === p.id
                              ? { ...x, active: x.active === false }
                              : x,
                          ),
                        )
                      }
                    >
                      {p.active === false ? "Activate" : "Deactivate"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{
                        padding: "6px 12px",
                        fontSize: 10,
                        color: "#8E262E",
                      }}
                      onClick={() =>
                        persistProducts(products.filter((x) => x.id !== p.id))
                      }
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {/* ================= 6.6 ORDER MANAGEMENT ================= */}
        {tab === "orders" && (
          <>
            <div
              style={{
                display: "flex",
                gap: 8,
                marginBottom: 16,
                flexWrap: "wrap",
              }}
            >
              {(["ALL", "PENDING", "COMPLETED", "RETURNS"] as const).map(
                (f) => (
                  <button
                    key={f}
                    type="button"
                    className={orderFilter === f ? "btn" : "btn btn-outline"}
                    style={{ padding: "7px 12px", fontSize: 10 }}
                    onClick={() => setOrderFilter(f)}
                  >
                    {f}
                  </button>
                ),
              )}
            </div>

            <div style={{ display: "grid", gap: 14 }}>
              {filteredOrders.map((o) => (
                <article key={o.id} className="panel" style={{ padding: 20 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <span className="eyebrow">
                        {o.id} · {o.date}
                      </span>
                      <div
                        style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}
                      >
                        ₹{o.total.toLocaleString("en-IN")} · {o.itemsSummary}
                      </div>
                    </div>
                    <span className="pill">{o.status.replace(/_/g, " ")}</span>
                  </div>

                  <div
                    style={{
                      marginTop: 12,
                      padding: 12,
                      background: "#FAF8F5",
                      border: "1px solid var(--line)",
                      fontSize: 12,
                      display: "grid",
                      gap: 4,
                    }}
                  >
                    <div>
                      <strong>Customer:</strong> {o.customerName} (
                      {o.customerEmail}, {o.customerPhone}) —{" "}
                      {o.shippingAddress}
                    </div>
                    <div>
                      <strong>Seller:</strong> {o.sellerName}
                    </div>
                    <div>
                      <strong>Reseller Attribution:</strong>{" "}
                      {o.resellerRef || "Direct Storefront Order"}
                    </div>
                    {o.returnReason && (
                      <div style={{ color: "#8E262E" }}>
                        <strong>Return Request Reason:</strong> {o.returnReason}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                      flexWrap: "wrap",
                      marginTop: 14,
                    }}
                  >
                    <select
                      className="field"
                      value={o.status}
                      onChange={(e) => {
                        const nextStatus = e.target
                          .value as AdminOrder["status"];
                        persistOrders(
                          orders.map((x) =>
                            x.id === o.id ? { ...x, status: nextStatus } : x,
                          ),
                        );
                        syncOrderStatusEverywhere(o.id, nextStatus);
                      }}
                    >
                      <option value="PENDING">Pending</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="PROCESSING">Processing</option>
                      <option value="PACKED">Packed</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                      <option value="RETURN_REQUESTED">Return Requested</option>
                    </select>

                    {o.status !== "CANCELLED" && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: "7px 12px", fontSize: 10 }}
                        onClick={() => {
                          persistOrders(
                            orders.map((x) =>
                              x.id === o.id ? { ...x, status: "CANCELLED" } : x,
                            ),
                          );
                          syncOrderStatusEverywhere(o.id, "CANCELLED");
                        }}
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {/* ================= 6.7 WEBSITE MANAGEMENT ================= */}
        {tab === "website" && (
          <div style={{ display: "grid", gap: 20 }}>
            <section className="panel" style={{ padding: 20 }}>
              <span className="eyebrow">Homepage Banners</span>
              <div style={{ display: "grid", gap: 10, margin: "12px 0" }}>
                {website.banners.map((b) => (
                  <div
                    key={b.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      padding: 10,
                      background: "#FAF8F5",
                      border: "1px solid var(--line)",
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <strong>{b.title}</strong> — {b.subtitle}
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "5px 10px", fontSize: 10 }}
                      onClick={() =>
                        persistWebsite({
                          ...website,
                          banners: website.banners.map((x) =>
                            x.id === b.id ? { ...x, active: !x.active } : x,
                          ),
                        })
                      }
                    >
                      {b.active ? "Active" : "Hidden"}
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  className="field"
                  placeholder="Banner title"
                  value={newBannerTitle}
                  onChange={(e) => setNewBannerTitle(e.target.value)}
                />
                <input
                  className="field"
                  placeholder="Banner subtitle"
                  value={newBannerSub}
                  onChange={(e) => setNewBannerSub(e.target.value)}
                />
                <button
                  type="button"
                  className="btn"
                  style={{ padding: "8px 14px", fontSize: 10 }}
                  onClick={() => {
                    if (!newBannerTitle.trim()) return;
                    persistWebsite({
                      ...website,
                      banners: [
                        ...website.banners,
                        {
                          id: `BNR-${Date.now()}`,
                          title: newBannerTitle.trim(),
                          subtitle: newBannerSub.trim(),
                          cta: "Shop Now",
                          active: true,
                        },
                      ],
                    });
                    setNewBannerTitle("");
                    setNewBannerSub("");
                  }}
                >
                  Add Banner
                </button>
              </div>
            </section>

            <section className="panel" style={{ padding: 20 }}>
              <span className="eyebrow">Promotional Offers</span>
              <div style={{ display: "grid", gap: 10, margin: "12px 0" }}>
                {website.offers.map((o) => (
                  <div
                    key={o.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      padding: 10,
                      background: "#FAF8F5",
                      border: "1px solid var(--line)",
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <strong>{o.label}</strong> — {o.detail}
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "5px 10px", fontSize: 10 }}
                      onClick={() =>
                        persistWebsite({
                          ...website,
                          offers: website.offers.map((x) =>
                            x.id === o.id ? { ...x, active: !x.active } : x,
                          ),
                        })
                      }
                    >
                      {o.active ? "Active" : "Paused"}
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  className="field"
                  placeholder="Offer title"
                  value={newOfferLabel}
                  onChange={(e) => setNewOfferLabel(e.target.value)}
                />
                <input
                  className="field"
                  placeholder="Offer details"
                  value={newOfferDetail}
                  onChange={(e) => setNewOfferDetail(e.target.value)}
                />
                <button
                  type="button"
                  className="btn"
                  style={{ padding: "8px 14px", fontSize: 10 }}
                  onClick={() => {
                    if (!newOfferLabel.trim()) return;
                    persistWebsite({
                      ...website,
                      offers: [
                        ...website.offers,
                        {
                          id: `OFR-${Date.now()}`,
                          label: newOfferLabel.trim(),
                          detail: newOfferDetail.trim(),
                          active: true,
                        },
                      ],
                    });
                    setNewOfferLabel("");
                    setNewOfferDetail("");
                  }}
                >
                  Add Offer
                </button>
              </div>
            </section>

            <section className="panel" style={{ padding: 20 }}>
              <span className="eyebrow">Featured Products</span>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginTop: 12,
                }}
              >
                {products.map((p) => {
                  const isFeatured = website.featuredProductIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={isFeatured ? "btn" : "btn btn-outline"}
                      style={{ padding: "7px 12px", fontSize: 10 }}
                      onClick={() =>
                        persistWebsite({
                          ...website,
                          featuredProductIds: isFeatured
                            ? website.featuredProductIds.filter(
                                (id) => id !== p.id,
                              )
                            : [...website.featuredProductIds, p.id],
                        })
                      }
                    >
                      {isFeatured ? "★ " : ""}
                      {p.name}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="panel" style={{ padding: 20 }}>
              <span className="eyebrow">Category Banners</span>
              <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                {website.categoryBanners.map((cb) => (
                  <div
                    key={cb.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      padding: 10,
                      background: "#FAF8F5",
                      border: "1px solid var(--line)",
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <strong>{cb.category}:</strong> {cb.headline}
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "5px 10px", fontSize: 10 }}
                      onClick={() =>
                        persistWebsite({
                          ...website,
                          categoryBanners: website.categoryBanners.map((x) =>
                            x.id === cb.id ? { ...x, active: !x.active } : x,
                          ),
                        })
                      }
                    >
                      {cb.active ? "Active" : "Hidden"}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel" style={{ padding: 20 }}>
              <span className="eyebrow">Coupons</span>
              <div style={{ display: "grid", gap: 10, margin: "12px 0" }}>
                {website.coupons.map((cp) => (
                  <div
                    key={cp.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      padding: 10,
                      background: "#FAF8F5",
                      border: "1px solid var(--line)",
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <strong>{cp.code}</strong> · {cp.discountPct}% OFF (Min
                      order ₹{cp.minOrder})
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "5px 10px", fontSize: 10 }}
                      onClick={() =>
                        persistWebsite({
                          ...website,
                          coupons: website.coupons.map((x) =>
                            x.id === cp.id ? { ...x, active: !x.active } : x,
                          ),
                        })
                      }
                    >
                      {cp.active ? "Active" : "Disabled"}
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  className="field"
                  placeholder="Code (e.g. FESTIVE20)"
                  value={newCouponCode}
                  onChange={(e) =>
                    setNewCouponCode(e.target.value.toUpperCase())
                  }
                />
                <input
                  type="number"
                  className="field"
                  style={{ width: 90 }}
                  placeholder="% Off"
                  value={newCouponPct}
                  onChange={(e) => setNewCouponPct(e.target.value)}
                />
                <input
                  type="number"
                  className="field"
                  style={{ width: 120 }}
                  placeholder="Min ₹"
                  value={newCouponMin}
                  onChange={(e) => setNewCouponMin(e.target.value)}
                />
                <button
                  type="button"
                  className="btn"
                  style={{ padding: "8px 14px", fontSize: 10 }}
                  onClick={() => {
                    if (!newCouponCode.trim()) return;
                    persistWebsite({
                      ...website,
                      coupons: [
                        ...website.coupons,
                        {
                          id: `CPN-${Date.now()}`,
                          code: newCouponCode.trim(),
                          discountPct: Number(newCouponPct) || 10,
                          minOrder: Number(newCouponMin) || 0,
                          active: true,
                        },
                      ],
                    });
                    setNewCouponCode("");
                  }}
                >
                  Add Coupon
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
