"use client";

import { syncOrderStatusEverywhere } from "@/lib/order-flow";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { SellerApplication } from "@/components/seller-auth";

type ProductApprovalStatus = "APPROVED" | "PENDING" | "REJECTED";

type SellerProduct = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  discountPrice?: number;
  sizes: string[];
  colours: string[];
  stock: number;
  images: string[];
  approvalStatus: ProductApprovalStatus;
};

type SellerOrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "PACKED"
  | "READY_FOR_DISPATCH"
  | "COMPLETED";

type SellerOrder = {
  id: string;
  date: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  items: {
    productName: string;
    size: string;
    colour: string;
    quantity: number;
    unitPrice: number;
  }[];
  total: number;
  status: SellerOrderStatus;
};

const CATEGORIES = [
  "Men's",
  "Women's",
  "Kids",
  "Girls'",
  "Electronics",
  "Footwear",
  "Accessories",
  "Beauty",
];

const INITIAL_PRODUCTS: SellerProduct[] = [
  {
    id: "PRD-101",
    name: "Tailored Linen Overshirt",
    category: "Men's",
    description:
      "Breathable European flax linen overshirt with corozo buttons.",
    price: 3499,
    discountPrice: 2899,
    sizes: ["S", "M", "L", "XL"],
    colours: ["Ivory", "Charcoal", "Olive"],
    stock: 24,
    images: ["linen-overshirt-front.jpg"],
    approvalStatus: "APPROVED",
  },
  {
    id: "PRD-102",
    name: "Structured Silk Midi Dress",
    category: "Women's",
    description: "Bias-cut mulberry silk midi dress with concealed side zip.",
    price: 5999,
    discountPrice: 4999,
    sizes: ["XS", "S", "M", "L"],
    colours: ["Champagne", "Espresso"],
    stock: 14,
    images: ["silk-midi-dress.jpg"],
    approvalStatus: "APPROVED",
  },
  {
    id: "PRD-103",
    name: "Minimalist Leather Chelsea Boot",
    category: "Footwear",
    description: "Full-grain calfskin boot with Blake-stitched rubber sole.",
    price: 7499,
    sizes: ["7", "8", "9", "10"],
    colours: ["Black", "Cognac"],
    stock: 9,
    images: ["chelsea-boot.jpg"],
    approvalStatus: "PENDING",
  },
];

const INITIAL_ORDERS: SellerOrder[] = [
  {
    id: "ORD-8821",
    date: "20 Dec 2026",
    customerName: "Aarav Sharma",
    customerPhone: "+91 98765 43210",
    shippingAddress: "42 Indiranagar 100ft Rd, Bengaluru, Karnataka 560038",
    items: [
      {
        productName: "Tailored Linen Overshirt",
        size: "L",
        colour: "Ivory",
        quantity: 2,
        unitPrice: 2899,
      },
    ],
    total: 5798,
    status: "PENDING",
  },
  {
    id: "ORD-8819",
    date: "19 Dec 2026",
    customerName: "Meera Nair",
    customerPhone: "+91 98450 11223",
    shippingAddress: "18 Lavelle Road, Shanthala Nagar, Bengaluru 560001",
    items: [
      {
        productName: "Structured Silk Midi Dress",
        size: "M",
        colour: "Champagne",
        quantity: 1,
        unitPrice: 4999,
      },
    ],
    total: 4999,
    status: "PROCESSING",
  },
  {
    id: "ORD-8790",
    date: "15 Dec 2026",
    customerName: "Rohan Verma",
    customerPhone: "+91 99001 44556",
    shippingAddress: "Tower B, Koramangala 4th Block, Bengaluru 560034",
    items: [
      {
        productName: "Tailored Linen Overshirt",
        size: "M",
        colour: "Charcoal",
        quantity: 1,
        unitPrice: 2899,
      },
    ],
    total: 2899,
    status: "COMPLETED",
  },
];

const PRODUCTS_KEY = "drapexis-seller-products";
const ORDERS_KEY = "drapexis-seller-orders";

export function SellerDashboard({
  section = "overview",
  seller,
}: {
  section?: string;
  seller: SellerApplication;
}) {
  const [tab, setTab] = useState<"overview" | "products" | "orders">(
    section === "products" || section === "orders" ? section : "overview",
  );

  // Products state (4.3)
  const [products, setProducts] = useState<SellerProduct[]>(INITIAL_PRODUCTS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [sizesInput, setSizesInput] = useState("S, M, L, XL");
  const [coloursInput, setColoursInput] = useState("Black, Ivory");
  const [stock, setStock] = useState("20");
  const [images, setImages] = useState<string[]>([]);
  const [productNotice, setProductNotice] = useState("");

  // Orders state (4.4)
  const [orders, setOrders] = useState<SellerOrder[]>(INITIAL_ORDERS);
  const [orderFilter, setOrderFilter] = useState<
    "ALL" | "ACTIVE" | "COMPLETED"
  >("ALL");

  useEffect(() => {
    try {
      const savedP = JSON.parse(localStorage.getItem(PRODUCTS_KEY) || "null");
      if (Array.isArray(savedP) && savedP.length) setProducts(savedP);
      const savedO = JSON.parse(localStorage.getItem(ORDERS_KEY) || "null");
      if (Array.isArray(savedO) && savedO.length) setOrders(savedO);
    } catch {
      // keep defaults
    }
  }, []);

  const persistProducts = (next: SellerProduct[]) => {
    setProducts(next);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(next));
  };

  const persistOrders = (next: SellerOrder[]) => {
    setOrders(next);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
  };

  // 4.2 Metrics
  const totalProducts = products.length;
  const activeProducts = products.filter(
    (p) => p.approvalStatus === "APPROVED",
  ).length;
  const pendingApprovalProducts = products.filter(
    (p) => p.approvalStatus === "PENDING",
  ).length;
  const availableStock = products.reduce((sum, p) => sum + p.stock, 0);

  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.status === "COMPLETED").length;
  const pendingOrders = orders.filter((o) => o.status !== "COMPLETED").length;

  const grossSales = orders.reduce((sum, o) => sum + o.total, 0);
  const completedSales = orders
    .filter((o) => o.status === "COMPLETED")
    .reduce((sum, o) => sum + o.total, 0);
  const avgOrderValue = totalOrders ? Math.round(grossSales / totalOrders) : 0;

  // 4.3 Product Form Handlers
  const resetForm = () => {
    setEditingId(null);
    setName("");
    setCategory(CATEGORIES[0]);
    setDescription("");
    setPrice("");
    setDiscountPrice("");
    setSizesInput("S, M, L, XL");
    setColoursInput("Black, Ivory");
    setStock("20");
    setImages([]);
  };

  const handleEditProduct = (p: SellerProduct) => {
    setEditingId(p.id);
    setName(p.name);
    setCategory(p.category);
    setDescription(p.description);
    setPrice(String(p.price));
    setDiscountPrice(p.discountPrice ? String(p.discountPrice) : "");
    setSizesInput(p.sizes.join(", "));
    setColoursInput(p.colours.join(", "));
    setStock(String(p.stock));
    setImages(p.images);
    setTab("products");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Number(price);
    const numDiscount = discountPrice.trim()
      ? Number(discountPrice)
      : undefined;
    const numStock = Math.max(0, Number(stock) || 0);

    if (!name.trim() || !numPrice || numPrice <= 0) {
      setProductNotice("Please enter a valid product name and price.");
      return;
    }
    if (numDiscount && numDiscount >= numPrice) {
      setProductNotice("Discount price must be lower than the regular price.");
      return;
    }

    const parsedSizes = sizesInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedColours = coloursInput
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    if (editingId) {
      const updated = products.map((p) =>
        p.id === editingId
          ? {
              ...p,
              name: name.trim(),
              category,
              description: description.trim(),
              price: numPrice,
              discountPrice: numDiscount,
              sizes: parsedSizes,
              colours: parsedColours,
              stock: numStock,
              images: images.length ? images : p.images,
            }
          : p,
      );
      persistProducts(updated);
      setProductNotice(`Updated "${name.trim()}" successfully.`);
    } else {
      const newProduct: SellerProduct = {
        id: `PRD-${Date.now().toString().slice(-4)}`,
        name: name.trim(),
        category,
        description: description.trim(),
        price: numPrice,
        discountPrice: numDiscount,
        sizes: parsedSizes,
        colours: parsedColours,
        stock: numStock,
        images: images.length ? images : ["placeholder-product.jpg"],
        approvalStatus: "PENDING",
      };
      persistProducts([newProduct, ...products]);
      setProductNotice(
        `Added "${newProduct.name}" (Status: PENDING admin approval).`,
      );
    }
    resetForm();
  };

  const adjustStock = (id: string, delta: number) => {
    persistProducts(
      products.map((p) =>
        p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p,
      ),
    );
  };

  // 4.4 Order Status Update
  const updateOrderStatus = (id: string, nextStatus: SellerOrderStatus) => {
    persistOrders(
      orders.map((o) => (o.id === id ? { ...o, status: nextStatus } : o)),
    );
    syncOrderStatusEverywhere(id, nextStatus);
  };

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === "COMPLETED") return o.status === "COMPLETED";
    if (orderFilter === "ACTIVE") return o.status !== "COMPLETED";
    return true;
  });

  const navItems: { key: "overview" | "products" | "orders"; label: string }[] =
    [
      { key: "overview", label: "Dashboard Overview" },
      { key: "products", label: `Products (${totalProducts})` },
      { key: "orders", label: `Orders (${totalOrders})` },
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
          Seller Portal
        </h3>
        <div
          style={{
            fontSize: 12,
            color: "rgba(245,243,239,.75)",
            margin: "0 8px 20px",
          }}
        >
          {seller.businessName}
          <div style={{ fontSize: 10, color: "#7ED99A", marginTop: 2 }}>
            ● APPROVED SELLER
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
          href="/seller/approvals"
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
            localStorage.removeItem("drapexis-active-seller");
            localStorage.removeItem("drapexis-role");
            window.location.href = "/seller/register";
          }}
        >
          Sign out ↗
        </button>
      </aside>

      {/* Main Content */}
      <main className="portal-main">
        <div className="eyebrow">Seller Portal / {tab}</div>
        <h1
          className="serif"
          style={{ fontSize: 40, fontWeight: 400, margin: "8px 0 24px" }}
        >
          {tab === "overview"
            ? "Seller Dashboard"
            : tab === "products"
              ? "Product Management"
              : "Order Management"}
        </h1>

        {/* ================= 4.2 SELLER DASHBOARD ================= */}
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
                { label: "Total Products", value: totalProducts },
                { label: "Active Products", value: activeProducts },
                { label: "Pending Approval", value: pendingApprovalProducts },
                { label: "Available Stock", value: `${availableStock} units` },
                { label: "Total Orders", value: totalOrders },
                { label: "Pending Orders", value: pendingOrders },
                { label: "Completed Orders", value: completedOrders },
              ].map((stat) => (
                <div key={stat.label} className="panel" style={{ padding: 20 }}>
                  <div className="eyebrow" style={{ fontSize: 10 }}>
                    {stat.label}
                  </div>
                  <div className="serif" style={{ fontSize: 32, marginTop: 8 }}>
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Basic Sales Information */}
            <div className="panel" style={{ padding: 24, marginTop: 20 }}>
              <span className="eyebrow">Basic Sales Information</span>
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
                    Gross Order Value
                  </div>
                  <div className="serif" style={{ fontSize: 28, marginTop: 4 }}>
                    ₹{grossSales.toLocaleString("en-IN")}
                  </div>
                </div>
                <div>
                  <div className="muted" style={{ fontSize: 11 }}>
                    Completed Sales Revenue
                  </div>
                  <div
                    className="serif"
                    style={{ fontSize: 28, marginTop: 4, color: "#2A6B41" }}
                  >
                    ₹{completedSales.toLocaleString("en-IN")}
                  </div>
                </div>
                <div>
                  <div className="muted" style={{ fontSize: 11 }}>
                    Average Order Value
                  </div>
                  <div className="serif" style={{ fontSize: 28, marginTop: 4 }}>
                    ₹{avgOrderValue.toLocaleString("en-IN")}
                  </div>
                </div>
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
                onClick={() => setTab("products")}
              >
                Manage Products →
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setTab("orders")}
              >
                Manage Orders →
              </button>
            </div>
          </>
        )}

        {/* ================= 4.3 SELLER PRODUCT MANAGEMENT ================= */}
        {tab === "products" && (
          <>
            <form
              onSubmit={handleSaveProduct}
              className="panel"
              style={{ padding: 24 }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <div>
                  <span className="eyebrow">Catalogue</span>
                  <h2
                    className="serif"
                    style={{ fontSize: 24, fontWeight: 400, margin: "4px 0 0" }}
                  >
                    {editingId
                      ? `Edit Product (${editingId})`
                      : "Add New Product"}
                  </h2>
                </div>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={resetForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {productNotice && (
                <div
                  style={{
                    padding: "10px 14px",
                    background: "#FAF8F5",
                    border: "1px solid var(--line)",
                    fontSize: 12,
                    marginBottom: 16,
                  }}
                >
                  {productNotice}
                </div>
              )}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 14,
                }}
              >
                <div>
                  <label className="field-label" style={{ marginTop: 0 }}>
                    Product Name *
                  </label>
                  <input
                    className="field"
                    style={{ width: "100%" }}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Merino Wool Sweater"
                    required
                  />
                </div>

                <div>
                  <label className="field-label" style={{ marginTop: 0 }}>
                    Category *
                  </label>
                  <select
                    className="field"
                    style={{ width: "100%" }}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="field-label" style={{ marginTop: 0 }}>
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    className="field"
                    style={{ width: "100%" }}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="2999"
                    required
                  />
                </div>

                <div>
                  <label className="field-label" style={{ marginTop: 0 }}>
                    Discount Price (₹)
                  </label>
                  <input
                    type="number"
                    className="field"
                    style={{ width: "100%" }}
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    placeholder="Optional"
                  />
                </div>

                <div>
                  <label className="field-label" style={{ marginTop: 0 }}>
                    Available Sizes (comma separated)
                  </label>
                  <input
                    className="field"
                    style={{ width: "100%" }}
                    value={sizesInput}
                    onChange={(e) => setSizesInput(e.target.value)}
                    placeholder="S, M, L, XL"
                  />
                </div>

                <div>
                  <label className="field-label" style={{ marginTop: 0 }}>
                    Available Colours (comma separated)
                  </label>
                  <input
                    className="field"
                    style={{ width: "100%" }}
                    value={coloursInput}
                    onChange={(e) => setColoursInput(e.target.value)}
                    placeholder="Black, Ivory, Olive"
                  />
                </div>

                <div>
                  <label className="field-label" style={{ marginTop: 0 }}>
                    Inventory (Stock) *
                  </label>
                  <input
                    type="number"
                    className="field"
                    style={{ width: "100%" }}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    min={0}
                    required
                  />
                </div>

                <div>
                  <label className="field-label" style={{ marginTop: 0 }}>
                    Upload Product Images
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []).map(
                        (f) => f.name,
                      );
                      if (files.length) setImages(files);
                    }}
                    style={{ fontSize: 11, marginTop: 6 }}
                  />
                  {images.length > 0 && (
                    <div
                      className="muted"
                      style={{ fontSize: 11, marginTop: 4 }}
                    >
                      Selected: {images.join(", ")}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <label className="field-label" style={{ marginTop: 0 }}>
                  Product Description *
                </label>
                <textarea
                  className="field"
                  style={{ width: "100%", minHeight: 70 }}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Material, fit, care instructions..."
                  required
                />
              </div>

              <button type="submit" className="btn" style={{ marginTop: 16 }}>
                {editingId ? "Update Product" : "Add Product"}
              </button>
            </form>

            {/* Product List */}
            <div style={{ display: "grid", gap: 14, marginTop: 22 }}>
              {products.map((p) => (
                <article key={p.id} className="panel" style={{ padding: 20 }}>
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
                        {p.id} · {p.category}
                      </span>
                      <h3
                        style={{
                          fontSize: 17,
                          fontWeight: 600,
                          margin: "4px 0",
                        }}
                      >
                        {p.name}
                      </h3>
                      <p
                        className="muted"
                        style={{ fontSize: 12, margin: "0 0 8px" }}
                      >
                        {p.description}
                      </p>
                      <div style={{ fontSize: 12 }}>
                        <strong>
                          ₹
                          {(p.discountPrice || p.price).toLocaleString("en-IN")}
                        </strong>{" "}
                        {p.discountPrice && (
                          <span
                            className="muted"
                            style={{
                              textDecoration: "line-through",
                              marginLeft: 6,
                            }}
                          >
                            ₹{p.price.toLocaleString("en-IN")}
                          </span>
                        )}
                        {" · "}Sizes: {p.sizes.join(", ")} {" · "}Colours:{" "}
                        {p.colours.join(", ")}
                      </div>
                      <div
                        className="muted"
                        style={{ fontSize: 11, marginTop: 4 }}
                      >
                        Images: {p.images.join(", ")}
                      </div>
                    </div>

                    <span
                      className="pill"
                      style={{
                        background:
                          p.approvalStatus === "APPROVED"
                            ? "#E3F2E8"
                            : p.approvalStatus === "REJECTED"
                              ? "#F6E4E4"
                              : "#F4ECDD",
                        color:
                          p.approvalStatus === "APPROVED"
                            ? "#2A6B41"
                            : p.approvalStatus === "REJECTED"
                              ? "#8E262E"
                              : "#7A5B32",
                      }}
                    >
                      {p.approvalStatus}
                    </span>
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
                    <span style={{ fontSize: 12 }}>
                      Stock: <strong>{p.stock}</strong>
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "5px 10px", fontSize: 11 }}
                      onClick={() => adjustStock(p.id, -1)}
                    >
                      −1
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "5px 10px", fontSize: 11 }}
                      onClick={() => adjustStock(p.id, 1)}
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "6px 12px", fontSize: 10 }}
                      onClick={() => handleEditProduct(p)}
                    >
                      Edit Product
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {/* ================= 4.4 SELLER ORDER MANAGEMENT ================= */}
        {tab === "orders" && (
          <>
            <div
              style={{
                display: "flex",
                gap: 10,
                marginBottom: 18,
                flexWrap: "wrap",
              }}
            >
              {(["ALL", "ACTIVE", "COMPLETED"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  className={orderFilter === f ? "btn" : "btn btn-outline"}
                  style={{ padding: "8px 14px", fontSize: 10 }}
                  onClick={() => setOrderFilter(f)}
                >
                  {f === "ALL"
                    ? `All Orders (${totalOrders})`
                    : f === "ACTIVE"
                      ? `Pending / In Progress (${pendingOrders})`
                      : `Completed (${completedOrders})`}
                </button>
              ))}
            </div>

            <div style={{ display: "grid", gap: 16 }}>
              {filteredOrders.map((o) => (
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
                        Order #{o.id} · {o.date}
                      </span>
                      <div
                        style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}
                      >
                        ₹{o.total.toLocaleString("en-IN")}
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
                      {o.status.replaceAll("_", " ")}
                    </span>
                  </div>

                  {/* Customer Fulfilment Info */}
                  <div
                    style={{
                      marginTop: 12,
                      padding: 12,
                      background: "#FAF8F5",
                      border: "1px solid var(--line)",
                      fontSize: 12,
                    }}
                  >
                    <strong>Customer Fulfilment Details:</strong>{" "}
                    {o.customerName} · {o.customerPhone}
                    <div className="muted" style={{ marginTop: 3 }}>
                      {o.shippingAddress}
                    </div>
                  </div>

                  {/* Ordered Products & Quantities */}
                  <div style={{ marginTop: 12, fontSize: 12 }}>
                    <strong>Ordered Items:</strong>
                    <ul style={{ margin: "6px 0 0 18px", padding: 0 }}>
                      {o.items.map((item, idx) => (
                        <li key={idx} style={{ marginBottom: 4 }}>
                          {item.productName} ({item.size}, {item.colour}) —{" "}
                          <strong>Qty: {item.quantity}</strong> × ₹
                          {item.unitPrice.toLocaleString("en-IN")}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Status Actions */}
                  {o.status !== "COMPLETED" && (
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        flexWrap: "wrap",
                        marginTop: 16,
                      }}
                    >
                      {o.status === "PENDING" && (
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "7px 12px", fontSize: 10 }}
                          onClick={() => updateOrderStatus(o.id, "PROCESSING")}
                        >
                          Start Processing
                        </button>
                      )}
                      {(o.status === "PENDING" ||
                        o.status === "PROCESSING") && (
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "7px 12px", fontSize: 10 }}
                          onClick={() => updateOrderStatus(o.id, "PACKED")}
                        >
                          Mark as Packed
                        </button>
                      )}
                      {o.status !== "READY_FOR_DISPATCH" && (
                        <button
                          type="button"
                          className="btn"
                          style={{ padding: "7px 12px", fontSize: 10 }}
                          onClick={() =>
                            updateOrderStatus(o.id, "READY_FOR_DISPATCH")
                          }
                        >
                          Ready for Dispatch
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: "7px 12px", fontSize: 10 }}
                        onClick={() => updateOrderStatus(o.id, "COMPLETED")}
                      >
                        Mark Completed
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
