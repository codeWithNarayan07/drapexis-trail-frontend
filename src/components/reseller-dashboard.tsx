"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ResellerAccount } from "@/components/reseller-auth";

type CatalogueProduct = {
  id: string;
  slug: string;
  name: string;
  category: string;
  originalPrice: number;
  maxResellPrice: number;
  description: string;
  image: string;
  sizes: string[];
};

type SharedSelection = {
  productId: string;
  sellingPrice: number;
  sharedAt: string;
};

type ResellerOrder = {
  id: string;
  date: string;
  productName: string;
  quantity: number;
  originalPrice: number;
  resellerPrice: number;
  estimatedMargin: number;
  status: "PENDING" | "CONFIRMED" | "SHIPPED" | "COMPLETED";
  customerCity: string;
};

const CATALOGUE: CatalogueProduct[] = [
  {
    id: "CAT-01",
    slug: "cotton-relaxed-tee",
    name: "Heavyweight Cotton Relaxed Tee",
    category: "Men's",
    originalPrice: 500,
    maxResellPrice: 1000,
    description:
      "240 GSM combed cotton crew-neck tee. Pre-shrunk, breathable everyday fit.",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80",
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: "CAT-02",
    slug: "tailored-linen-overshirt",
    name: "Tailored Linen Overshirt",
    category: "Men's",
    originalPrice: 1800,
    maxResellPrice: 3200,
    description:
      "European flax linen overshirt with corozo buttons and chest patch pocket.",
    image:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80",
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: "CAT-03",
    slug: "pleated-midi-dress",
    name: "Pleated Satin Midi Dress",
    category: "Women's",
    originalPrice: 2200,
    maxResellPrice: 4000,
    description:
      "Fluid satin-finish midi dress with soft pleats and concealed side zip.",
    image:
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=80",
    sizes: ["XS", "S", "M", "L"],
  },
  {
    id: "CAT-04",
    slug: "minimalist-tote-bag",
    name: "Structured Canvas & Leather Tote",
    category: "Accessories",
    originalPrice: 1200,
    maxResellPrice: 2400,
    description:
      "Everyday carryall with reinforced leather handles and interior zip pouch.",
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80",
    sizes: ["One Size"],
  },
];

const INITIAL_ORDERS: ResellerOrder[] = [
  {
    id: "RORD-401",
    date: "20 Dec 2026",
    productName: "Heavyweight Cotton Relaxed Tee",
    quantity: 2,
    originalPrice: 500,
    resellerPrice: 650,
    estimatedMargin: 300,
    status: "SHIPPED",
    customerCity: "Bengaluru, KA",
  },
  {
    id: "RORD-398",
    date: "18 Dec 2026",
    productName: "Tailored Linen Overshirt",
    quantity: 1,
    originalPrice: 1800,
    resellerPrice: 2300,
    estimatedMargin: 500,
    status: "COMPLETED",
    customerCity: "Pune, MH",
  },
  {
    id: "RORD-392",
    date: "14 Dec 2026",
    productName: "Structured Canvas & Leather Tote",
    quantity: 1,
    originalPrice: 1200,
    resellerPrice: 1650,
    estimatedMargin: 450,
    status: "COMPLETED",
    customerCity: "Hyderabad, TS",
  },
];

const SHARED_KEY = "drapexis-reseller-shared";

export function ResellerDashboard({
  section = "overview",
  reseller,
}: {
  section?: string;
  reseller: ResellerAccount;
}) {
  const [tab, setTab] = useState<"overview" | "catalogue" | "orders">(
    section === "catalogue" || section === "orders" ? section : "overview",
  );

  // 5.3 Reseller product selections & custom prices
  const [shared, setShared] = useState<Record<string, SharedSelection>>({
    "CAT-01": {
      productId: "CAT-01",
      sellingPrice: 650,
      sharedAt: "20 Dec 2026",
    },
  });
  const [priceInputs, setPriceInputs] = useState<Record<string, string>>({
    "CAT-01": "650",
    "CAT-02": "2300",
    "CAT-03": "2800",
    "CAT-04": "1650",
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [priceError, setPriceError] = useState<Record<string, string>>({});

  // 5.4 Orders
  const [orders, setOrders] = useState<ResellerOrder[]>(INITIAL_ORDERS);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SHARED_KEY) || "null");
      if (saved && typeof saved === "object") setShared(saved);

      const savedOrders = JSON.parse(
        localStorage.getItem("drapexis-reseller-orders") || "[]",
      );
      if (Array.isArray(savedOrders) && savedOrders.length) {
        setOrders([...savedOrders, ...INITIAL_ORDERS]);
      }
    } catch {
      // keep default
    }
  }, []);

  const persistShared = (next: Record<string, SharedSelection>) => {
    setShared(next);
    localStorage.setItem(SHARED_KEY, JSON.stringify(next));
  };

  // 5.2 Metrics
  const totalSharedProducts = Object.keys(shared).length;
  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.status === "COMPLETED").length;
  const totalSales = orders.reduce(
    (sum, o) => sum + o.resellerPrice * o.quantity,
    0,
  );
  const totalGrossMargin = orders.reduce(
    (sum, o) => sum + o.estimatedMargin,
    0,
  );
  const pendingEarnings = orders
    .filter((o) => o.status !== "COMPLETED")
    .reduce((sum, o) => sum + o.estimatedMargin, 0);

  // 5.3 Select / Save custom price within rules
  const validateAndSelect = (p: CatalogueProduct): number | null => {
    const val = Number(priceInputs[p.id]);
    if (!val || val < p.originalPrice) {
      setPriceError((prev) => ({
        ...prev,
        [p.id]: `Selling price cannot be below original price (₹${p.originalPrice}).`,
      }));
      return null;
    }
    if (val > p.maxResellPrice) {
      setPriceError((prev) => ({
        ...prev,
        [p.id]: `Maximum allowed selling price is ₹${p.maxResellPrice}.`,
      }));
      return null;
    }
    setPriceError((prev) => ({ ...prev, [p.id]: "" }));
    persistShared({
      ...shared,
      [p.id]: {
        productId: p.id,
        sellingPrice: val,
        sharedAt: new Date().toLocaleDateString("en-IN"),
      },
    });
    return val;
  };

  const buildShareLink = (p: CatalogueProduct, sellingPrice: number) => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost:3000";
    return `${origin}/product/${p.slug}?ref=${reseller.id}&price=${sellingPrice}`;
  };

  const handleCopyLink = (p: CatalogueProduct) => {
    const validPrice = validateAndSelect(p);
    if (!validPrice) return;
    const link = buildShareLink(p, validPrice);
    navigator.clipboard?.writeText(link);
    setCopiedId(p.id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  const handleWhatsAppShare = (p: CatalogueProduct) => {
    const validPrice = validateAndSelect(p);
    if (!validPrice) return;
    const link = buildShareLink(p, validPrice);
    const text = encodeURIComponent(
      `Check out *${p.name}* on Drapexis for ₹${validPrice.toLocaleString("en-IN")}!\n${p.description}\nOrder here: ${link}`,
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const navItems: {
    key: "overview" | "catalogue" | "orders";
    label: string;
  }[] = [
    { key: "overview", label: "Dashboard Overview" },
    { key: "catalogue", label: `Product Catalogue (${CATALOGUE.length})` },
    { key: "orders", label: `Reseller Orders (${totalOrders})` },
  ];

  return (
    <div className="portal-shell">
      {/* Sidebar */}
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
          style={{ color: "#C8A97E", margin: "28px 8px 6px" }}
        >
          Reseller Portal
        </h3>
        <div
          style={{
            fontSize: 12,
            color: "rgba(245,243,239,.75)",
            margin: "0 8px 20px",
          }}
        >
          {reseller.fullName}
          <div style={{ fontSize: 10, color: "#7ED99A", marginTop: 2 }}>
            ● APPROVED RESELLER ({reseller.id})
          </div>
        </div>

        {navItems.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "11px 12px",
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

        <Link
          href="/reseller/approvals"
          style={{
            display: "block",
            padding: "11px 12px",
            marginTop: 12,
            fontSize: 11,
            color: "rgba(245,243,239,.65)",
          }}
        >
          Admin Approval Queue ↗
        </Link>

        <button
          type="button"
          className="btn btn-outline"
          style={{
            width: "100%",
            marginTop: 28,
            padding: "10px 14px",
            fontSize: 10,
            color: "#F5F3EF",
            borderColor: "rgba(245,243,239,.25)",
          }}
          onClick={() => {
            localStorage.removeItem("drapexis-active-reseller");
            window.location.href = "/reseller/register";
          }}
        >
          Sign out ↗
        </button>
      </aside>

      {/* Main Content */}
      <main className="portal-main">
        <div className="eyebrow">Reseller Portal / {tab}</div>
        <h1
          className="serif"
          style={{ fontSize: 40, fontWeight: 400, margin: "8px 0 20px" }}
        >
          {tab === "overview"
            ? "Reseller Dashboard"
            : tab === "catalogue"
              ? "Reseller Product Catalogue"
              : "Reseller Orders & Earnings"}
        </h1>

        {/* Gross Margin Disclaimer Banner */}
        <div
          style={{
            padding: "12px 16px",
            marginBottom: 22,
            background: "#FBF6EC",
            border: "1px solid #E5D5B5",
            fontSize: 12,
            color: "#6B5229",
            lineHeight: 1.5,
          }}
        >
          <strong>Note on Estimated Gross Margin:</strong> Displayed margins are{" "}
          <strong>gross margin estimates</strong>, not guaranteed final
          earnings. Shipping charges, discounts, taxes, commissions, returns,
          and other applicable deductions are considered before final payable
          settlements (Phase 2).
        </div>

        {/* ================= 5.2 RESELLER DASHBOARD ================= */}
        {tab === "overview" && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: 14,
              }}
            >
              {[
                { label: "Total Shared Products", value: totalSharedProducts },
                { label: "Total Orders", value: totalOrders },
                {
                  label: "Total Sales",
                  value: `₹${totalSales.toLocaleString("en-IN")}`,
                },
                {
                  label: "Est. Gross Margin",
                  value: `₹${totalGrossMargin.toLocaleString("en-IN")}`,
                },
                {
                  label: "Pending Earnings (Est.)",
                  value: `₹${pendingEarnings.toLocaleString("en-IN")}`,
                },
                { label: "Completed Orders", value: completedOrders },
              ].map((stat) => (
                <div key={stat.label} className="panel" style={{ padding: 20 }}>
                  <div className="eyebrow" style={{ fontSize: 10 }}>
                    {stat.label}
                  </div>
                  <div className="serif" style={{ fontSize: 30, marginTop: 8 }}>
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Basic Sales History */}
            <div className="panel" style={{ padding: 24, marginTop: 22 }}>
              <span className="eyebrow">Basic Sales History</span>
              <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
                {orders.map((o) => (
                  <div
                    key={o.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 10,
                      paddingBottom: 12,
                      borderBottom: "1px solid var(--line)",
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <strong>{o.id}</strong> · {o.productName} (Qty{" "}
                      {o.quantity})
                      <div className="muted" style={{ fontSize: 11 }}>
                        {o.date} · {o.customerCity}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div>
                        Sale:{" "}
                        <strong>
                          ₹
                          {(o.resellerPrice * o.quantity).toLocaleString(
                            "en-IN",
                          )}
                        </strong>
                      </div>
                      <div style={{ color: "#2A6B41", fontSize: 11 }}>
                        Est. Gross Margin: +₹
                        {o.estimatedMargin.toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: 12,
                marginTop: 20,
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                className="btn"
                onClick={() => setTab("catalogue")}
              >
                Browse &amp; Share Products →
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setTab("orders")}
              >
                View Reseller Orders →
              </button>
            </div>
          </>
        )}

        {/* ================= 5.3 RESELLER PRODUCT CATALOGUE ================= */}
        {tab === "catalogue" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: 18,
            }}
          >
            {CATALOGUE.map((p) => {
              const enteredPrice = Number(priceInputs[p.id]) || 0;
              const estMargin = enteredPrice - p.originalPrice;
              const isSelected = Boolean(shared[p.id]);

              return (
                <article
                  key={p.id}
                  className="panel"
                  style={{
                    padding: 18,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <img
                      src={p.image}
                      alt={p.name}
                      style={{
                        width: "100%",
                        height: 200,
                        objectFit: "cover",
                        marginBottom: 14,
                        background: "#EFECE6",
                      }}
                    />
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <span className="eyebrow">
                        {p.category} · {p.id}
                      </span>
                      {isSelected && (
                        <span
                          className="pill"
                          style={{ background: "#E3F2E8", color: "#2A6B41" }}
                        >
                          SELECTED TO RESELL
                        </span>
                      )}
                    </div>
                    <h3
                      style={{ fontSize: 17, fontWeight: 600, margin: "6px 0" }}
                    >
                      {p.name}
                    </h3>
                    <p
                      className="muted"
                      style={{
                        fontSize: 12,
                        margin: "0 0 10px",
                        lineHeight: 1.5,
                      }}
                    >
                      {p.description}
                    </p>
                    <div
                      className="muted"
                      style={{ fontSize: 11, marginBottom: 12 }}
                    >
                      Sizes: {p.sizes.join(", ")}
                    </div>

                    {/* Price & Auto Margin Calculator */}
                    <div
                      style={{
                        padding: 12,
                        background: "#FAF8F5",
                        border: "1px solid var(--line)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 12,
                          marginBottom: 8,
                        }}
                      >
                        <span>Original Product Price:</span>
                        <strong>
                          ₹{p.originalPrice.toLocaleString("en-IN")}
                        </strong>
                      </div>

                      <label
                        className="field-label"
                        style={{ marginTop: 0, fontSize: 10 }}
                      >
                        Your Selling Price (₹{p.originalPrice} – ₹
                        {p.maxResellPrice})
                      </label>
                      <input
                        type="number"
                        className="field"
                        style={{ width: "100%", marginTop: 4 }}
                        value={priceInputs[p.id] ?? ""}
                        onChange={(e) =>
                          setPriceInputs((prev) => ({
                            ...prev,
                            [p.id]: e.target.value,
                          }))
                        }
                      />

                      {priceError[p.id] && (
                        <div
                          style={{
                            fontSize: 11,
                            color: "#8E262E",
                            marginTop: 6,
                          }}
                        >
                          {priceError[p.id]}
                        </div>
                      )}

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginTop: 10,
                          paddingTop: 8,
                          borderTop: "1px solid var(--line)",
                          fontSize: 13,
                        }}
                      >
                        <span>Estimated Gross Margin:</span>
                        <strong
                          style={{
                            color: estMargin >= 0 ? "#2A6B41" : "#8E262E",
                          }}
                        >
                          {estMargin >= 0
                            ? `+₹${estMargin.toLocaleString("en-IN")}`
                            : `-₹${Math.abs(estMargin)}`}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      flexWrap: "wrap",
                      marginTop: 14,
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "8px 12px", fontSize: 10 }}
                      onClick={() => validateAndSelect(p)}
                    >
                      {isSelected ? "Update Price" : "Select to Resell"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "8px 12px", fontSize: 10 }}
                      onClick={() => handleCopyLink(p)}
                    >
                      {copiedId === p.id ? "✓ Link Copied" : "Copy Share Link"}
                    </button>
                    <button
                      type="button"
                      className="btn"
                      style={{
                        padding: "8px 12px",
                        fontSize: 10,
                        background: "#1F7A4C",
                      }}
                      onClick={() => handleWhatsAppShare(p)}
                    >
                      Share on WhatsApp
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* ================= 5.4 RESELLER ORDER MANAGEMENT ================= */}
        {tab === "orders" && (
          <div style={{ display: "grid", gap: 16 }}>
            {orders.map((o) => (
              <article key={o.id} className="panel" style={{ padding: 22 }}>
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
                      Order #{o.id} · {o.date} · Via Your Share Link
                    </span>
                    <h3
                      style={{ fontSize: 17, fontWeight: 600, margin: "4px 0" }}
                    >
                      {o.productName} × {o.quantity}
                    </h3>
                    <div className="muted" style={{ fontSize: 12 }}>
                      Destination: {o.customerCity}
                    </div>
                  </div>
                  <span
                    className="pill"
                    style={{
                      background:
                        o.status === "COMPLETED" ? "#E3F2E8" : "#F4ECDD",
                      color: o.status === "COMPLETED" ? "#2A6B41" : "#7A5B32",
                    }}
                  >
                    {o.status}
                  </span>
                </div>

                <div
                  style={{
                    marginTop: 14,
                    padding: 12,
                    background: "#FAF8F5",
                    border: "1px solid var(--line)",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                    gap: 10,
                    fontSize: 12,
                  }}
                >
                  <div>
                    <span className="muted">Original Price</span>
                    <div>
                      <strong>
                        ₹{o.originalPrice.toLocaleString("en-IN")}
                      </strong>{" "}
                      / unit
                    </div>
                  </div>
                  <div>
                    <span className="muted">Your Selling Price</span>
                    <div>
                      <strong>
                        ₹{o.resellerPrice.toLocaleString("en-IN")}
                      </strong>{" "}
                      / unit
                    </div>
                  </div>
                  <div>
                    <span className="muted">Est. Gross Margin</span>
                    <div style={{ color: "#2A6B41" }}>
                      <strong>
                        +₹{o.estimatedMargin.toLocaleString("en-IN")}
                      </strong>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
