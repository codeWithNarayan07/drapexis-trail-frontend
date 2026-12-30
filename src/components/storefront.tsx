"use client";
import {
  broadcastNewOrder,
  captureResellerRefFromUrl,
  getActiveResellerRef,
} from "@/lib/order-flow";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { categories, orders as initialOrders, products } from "@/data/mock";
import type { Product, Role, CartItem, Order, OrderStatus } from "@/types";
import dynamic from "next/dynamic";
import {
  EditorialLine,
  Reveal,
  StaggerGrid,
  StaggerItem,
  TiltBanner,
} from "@/components/motion-primitives";
import { AnimatePresence, motion } from "framer-motion";
import { VirtualTryOnModal } from "@/components/virtual-tryon-modal";

const HeroScene = dynamic(() => import("@/components/hero-scene"), {
  ssr: false,
  loading: () => null,
});

const Product3DViewer = dynamic(
  () => import("@/components/product-3d-viewer"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          height: "100%",
          display: "grid",
          placeItems: "center",
          color: "#C8A97E",
          fontSize: 11,
          letterSpacing: ".18em",
          textTransform: "uppercase",
        }}
      >
        Initializing 3D Studio…
      </div>
    ),
  },
);

const APPAREL_CATS = new Set(["mens", "womens", "kids", "girls"]);
const SIZED_CATS = new Set([
  "mens",
  "womens",
  "kids",
  "girls",
  "footwear-accessories",
]);

const ATELIER_ITEMS = [
  {
    id: "electronics",
    label: "Acoustic",
    title: "Pulse Wireless Headphones",
    subtitle: "Brushed anodized alloy & spatial acoustic chambers",
    href: "/category/electronics",
  },
  {
    id: "footwear-accessories",
    label: "Horology",
    title: "Sculpted Minimalist Timepiece",
    subtitle: "38mm stainless bezel with sapphire-grade clarity",
    href: "/category/footwear-accessories",
  },
  {
    id: "beauty",
    label: "Fragrance",
    title: "Cedar & Vetiver Eau de Parfum",
    subtitle: "Refractive heavy-wall glass & champagne gold collar",
    href: "/category/beauty",
  },
  {
    id: "womens",
    label: "Atelier",
    title: "Obsidian Monolith Edition",
    subtitle: "Architectural proportions with signature gold hardware",
    href: "/category/womens",
  },
];

const ATELIER_FINISHES = ["Onyx", "Champagne", "Ivory", "Sage"];

export function Header() {
  const [count, setCount] = useState(0);
  const [query, setQuery] = useState("");

  useEffect(() => {
    captureResellerRefFromUrl();
    const sync = () => {
      try {
        setCount(
          JSON.parse(localStorage.getItem("drapexis-cart") || "[]").reduce(
            (n: number, x: CartItem) => n + x.quantity,
            0,
          ),
        );
      } catch {
        setCount(0);
      }
    };
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  return (
    <>
      <div className="topbar"></div>
      <header className="site-header">
        <div className="wrap header-main">
          <button
            className="mobile-menu"
            aria-label="Open navigation"
            onClick={() =>
              document.getElementById("mobile-nav")?.classList.toggle("hidden")
            }
          >
            ☰
          </button>
          <Link href="/" className="brand">
            Drape<span>xis</span>
          </Link>
          <nav className="nav" aria-label="Main navigation">
            {categories.slice(0, 5).map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`}>
                {c.name}
              </Link>
            ))}
            <details style={{ position: "relative" }}>
              <summary
                style={{
                  listStyle: "none",
                  cursor: "pointer",
                  fontSize: 11,
                  letterSpacing: ".12em",
                  textTransform: "uppercase",
                }}
              >
                More ▾
              </summary>
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 10px)",
                  left: 0,
                  minWidth: 210,
                  background: "#FAF8F5",
                  border: "1px solid var(--line)",
                  padding: "8px 0",
                  zIndex: 40,
                  boxShadow: "0 12px 30px rgba(0,0,0,.08)",
                }}
              >
                {categories.slice(5).map((c) => (
                  <Link
                    key={c.slug}
                    href={`/category/${c.slug}`}
                    style={{
                      display: "block",
                      padding: "9px 14px",
                      fontSize: 11,
                    }}
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </details>
          </nav>
          <div className="header-actions">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                location.href = `/search?q=${encodeURIComponent(query)}`;
              }}
            >
              <input
                className="search"
                aria-label="Search products"
                placeholder="Search  ↗"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </form>
            <Link className="login-link" href="/account/login">
              Account
            </Link>
            <Link href="/cart" aria-label={`Shopping bag, ${count} items`}>
              Bag ({count})
            </Link>
          </div>
        </div>
        <nav
          id="mobile-nav"
          className="hidden wrap"
          aria-label="Mobile navigation"
          style={{ paddingBottom: 16 }}
        >
          {categories.map((c) => (
            <Link
              key={c.slug}
              style={{
                display: "inline-block",
                padding: "7px 9px",
                fontSize: 11,
              }}
              href={`/category/${c.slug}`}
            >
              {c.name}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <div className="brand">
              Drape<span>xis</span>
            </div>
            <p
              style={{
                maxWidth: 290,
                color: "#B8B0A6",
                fontSize: 13,
                lineHeight: 1.8,
              }}
            >
              A more considered way to discover the things you love. Thoughtful
              design, everyday utility, lasting style.
            </p>
            <p className="eyebrow" style={{ color: "#C8A97E", marginTop: 25 }}>
              Made for the everyday extraordinary.
            </p>
          </div>
          <div>
            <b className="eyebrow" style={{ color: "#F5F3EF" }}>
              Discover
            </b>
            {categories.map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`}>
                {c.name}
              </Link>
            ))}
          </div>
          <div>
            <b className="eyebrow" style={{ color: "#F5F3EF" }}>
              Your account
            </b>
            <Link href="/portal/customer">My account</Link>
            <Link href="/orders">Orders & returns</Link>
            <Link href="/wishlist">Wishlist</Link>
            <Link href="/cart">Shopping bag</Link>
          </div>
          <div>
            <b className="eyebrow" style={{ color: "#F5F3EF" }}>
              Marketplace
            </b>
            <Link href="/portal/seller">Sell with us</Link>
            <Link href="/portal/reseller">Become a reseller</Link>
            <Link href="/portal/admin">Admin</Link>
            <Link href="/account/login">Sign in</Link>
          </div>
        </div>
        <div
          style={{
            borderTop: "1px solid rgba(200,169,126,.2)",
            marginTop: 45,
            paddingTop: 20,
            display: "flex",
            justifyContent: "space-between",
            fontSize: 10,
            color: "#9B9287",
          }}
        >
          <span>© 2026 Drapexis · Infora Softwares</span>
          <span>Privacy · Terms · India / INR ₹</span>
        </div>
      </div>
    </footer>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const [saved, setSaved] = useState(false);

  const discountPct =
    product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100,
        )
      : 0;

  useEffect(() => {
    try {
      const list: string[] = JSON.parse(
        localStorage.getItem("drapexis-wishlist") || "[]",
      );
      setSaved(list.includes(product.id));
    } catch {
      setSaved(false);
    }
  }, [product.id]);

  const add = () => {
    const cart: CartItem[] = JSON.parse(
      localStorage.getItem("drapexis-cart") || "[]",
    );
    const old = cart.find((x) => x.productId === product.id);
    if (old) old.quantity++;
    else
      cart.push({
        productId: product.id,
        quantity: 1,
        size: product.sizes[0],
        color: product.colors[0],
        resellerRef: localStorage.getItem("drapexis-reseller-ref") || undefined,
      });
    localStorage.setItem("drapexis-cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("storage"));
  };

  return (
    <article className="product-card">
      <div className="product-photo">
        <Link href={`/product/${product.slug}`}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>
        {product.badge && (
          <span
            className="pill"
            style={{ position: "absolute", top: 12, left: 12 }}
          >
            {product.badge}
          </span>
        )}
        <button
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          onClick={() => {
            const next = !saved;
            setSaved(next);
            const list: string[] = JSON.parse(
              localStorage.getItem("drapexis-wishlist") || "[]",
            );
            localStorage.setItem(
              "drapexis-wishlist",
              JSON.stringify(
                next
                  ? Array.from(new Set([...list, product.id]))
                  : list.filter((x) => x !== product.id),
              ),
            );
          }}
          style={{
            position: "absolute",
            right: 12,
            top: 10,
            border: 0,
            background: "#FAF8F5dd",
            borderRadius: 30,
            width: 34,
            height: 34,
            cursor: "pointer",
          }}
        >
          {saved ? "♥" : "♡"}
        </button>
        <div
          style={{
            position: "absolute",
            bottom: 10,
            left: 10,
            right: 10,
            display: "grid",
            gridTemplateColumns: "1fr auto",
            gap: 6,
          }}
        >
          <button
            onClick={add}
            disabled={!product.stock}
            className="btn"
            style={{
              padding: "11px 10px",
              fontSize: 9,
              opacity: product.stock ? 1 : 0.5,
            }}
          >
            {product.stock ? "Add to bag" : "Sold out"}
          </button>
          <Link
            href={`/product/${product.slug}`}
            className="btn"
            style={{
              padding: "11px 12px",
              fontSize: 9,
              background: "#FAF8F5ee",
              color: "#1C1714",
              borderColor: "#E5DFD7",
            }}
          >
            View
          </Link>
        </div>
      </div>
      <div className="product-info">
        <div
          style={{ display: "flex", justifyContent: "space-between", gap: 8 }}
        >
          <h3>
            <Link href={`/product/${product.slug}`}>{product.name}</Link>
          </h3>
          <span style={{ fontSize: 11, whiteSpace: "nowrap" }}>
            ★ {product.rating}
          </span>
        </div>
        <div className="price">
          ₹{product.price.toLocaleString("en-IN")}
          <span className="old-price">
            ₹{product.originalPrice.toLocaleString("en-IN")}
          </span>
          {discountPct > 0 && (
            <span
              style={{
                marginLeft: 7,
                fontSize: 10,
                fontWeight: 600,
                color: "#9A7B56",
                letterSpacing: ".06em",
              }}
            >
              {discountPct}% OFF
            </span>
          )}
        </div>
        <div className="muted" style={{ fontSize: 10, marginTop: 6 }}>
          {product.colors.join(" · ")} · Sizes: {product.sizes.join(", ")}
        </div>
        <div
          style={{
            fontSize: 10,
            marginTop: 4,
            color: product.stock ? "#5B6E5D" : "#9E4B4B",
          }}
        >
          {product.stock ? `In stock (${product.stock})` : "Out of stock"}
        </div>
      </div>
    </article>
  );
}

const COLLECTION_TABS = [
  { id: "featured", label: "Featured" },
  { id: "trending", label: "Trending" },
  { id: "new", label: "New Arrivals" },
  { id: "bestsellers", label: "Best Sellers" },
] as const;

export function HomePage() {
  const [activeTab, setActiveTab] =
    useState<(typeof COLLECTION_TABS)[number]["id"]>("featured");
  const [atelierIdx, setAtelierIdx] = useState(0);
  const [atelierFinish, setAtelierFinish] = useState("Onyx");
  const [copiedCode, setCopiedCode] = useState(false);
  const activeAtelier = ATELIER_ITEMS[atelierIdx];

  const curatedProducts = useMemo(() => {
    if (activeTab === "featured") {
      return products.filter((p) => p.featured).slice(0, 4);
    }
    if (activeTab === "trending") {
      return [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 4);
    }
    if (activeTab === "new") {
      return [...products].reverse().slice(0, 4);
    }
    return [...products].sort((a, b) => b.rating - a.rating).slice(0, 4);
  }, [activeTab]);

  const offerProducts = useMemo(
    () =>
      [...products]
        .sort(
          (a, b) =>
            (b.originalPrice - b.price) / b.originalPrice -
            (a.originalPrice - a.price) / a.originalPrice,
        )
        .slice(0, 4),
    [],
  );

  return (
    <>
      <Header />
      <main>
        {/* Dark Luxury Interactive 3D Hero */}
        <section className="hero">
          <div className="wrap">
            <div className="hero-copy">
              <span className="eyebrow" style={{ color: "#C8A97E" }}>
                The New Season / 2026
              </span>
              <h1 className="serif">
                <EditorialLine delay={0.05}>A little more</EditorialLine>
                <EditorialLine delay={0.18}>
                  <i>you.</i> A lot more
                </EditorialLine>
                <EditorialLine delay={0.3}>considered.</EditorialLine>
              </h1>
              <p
                style={{
                  maxWidth: 390,
                  lineHeight: 1.85,
                  fontSize: 13,
                  color: "#C4BBB0",
                }}
              >
                Discover curated fashion, lifestyle, and everyday essentials
                from independent sellers—crafted to wear, keep, and share.
              </p>
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  marginTop: 30,
                  flexWrap: "wrap",
                }}
              >
                <Link className="btn btn-gold" href="/category/womens">
                  Explore the edit ↗
                </Link>
                <a className="btn btn-outline-light" href="#atelier-3d">
                  Enter 3D Studio
                </a>
              </div>
            </div>
          </div>
          <div className="hero-art">
            <HeroScene />
          </div>
        </section>

        {/* 8 Categories */}
        <section className="section">
          <div className="wrap">
            <Reveal>
              <div className="section-head">
                <div>
                  <span className="eyebrow">Find your point of view</span>
                  <h2>Explore the world of Drapexis</h2>
                </div>
                <span className="muted" style={{ fontSize: 12 }}>
                  Eight considered categories
                </span>
              </div>
            </Reveal>
            <StaggerGrid className="category-strip">
              {categories.map((c, i) => (
                <StaggerItem key={c.slug}>
                  <Link
                    className="category-chip"
                    style={{ display: "block", height: "100%" }}
                    href={`/category/${c.slug}`}
                  >
                    <span
                      style={{
                        display: "block",
                        font: "24px Georgia",
                        color: c.accent,
                        marginBottom: 8,
                      }}
                    >
                      0{i + 1}
                    </span>
                    {c.name}
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>

        {/* Featured / Trending / New Arrivals / Best Sellers */}
        <section className="section" style={{ background: "#F2EFE9" }}>
          <div className="wrap">
            <Reveal>
              <div
                className="section-head"
                style={{ flexWrap: "wrap", gap: 18 }}
              >
                <div>
                  <span className="eyebrow">A considered selection</span>
                  <h2>Pieces to keep close.</h2>
                </div>
                <div className="edit-tabs" role="tablist">
                  {COLLECTION_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      className={`edit-tab ${activeTab === tab.id ? "active" : ""}`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      {activeTab === tab.id && (
                        <motion.span
                          layoutId="edit-tab-pill"
                          className="edit-tab-bg"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                        />
                      )}
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                className="grid-products"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                {curatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </motion.div>
            </AnimatePresence>

            <div style={{ textAlign: "right", marginTop: 24 }}>
              <Link href="/search" className="eyebrow">
                Shop all pieces ↗
              </Link>
            </div>
          </div>
        </section>

        {/* Interactive 3D Atelier Showcase */}
        <section id="atelier-3d" className="atelier-section">
          <div className="wrap">
            <div className="atelier-grid">
              <div className="atelier-stage">
                <Product3DViewer
                  category={activeAtelier.id}
                  colorName={atelierFinish}
                  label={activeAtelier.label}
                />
              </div>
              <Reveal delay={0.1}>
                <span className="eyebrow" style={{ color: "#C8A97E" }}>
                  Interactive 360° Showroom
                </span>
                <h2
                  className="serif"
                  style={{
                    fontSize: "clamp(32px, 4vw, 48px)",
                    fontWeight: 400,
                    margin: "12px 0 14px",
                    lineHeight: 1.08,
                  }}
                >
                  {activeAtelier.title}
                </h2>
                <p
                  style={{
                    color: "#B8B0A6",
                    fontSize: 13,
                    lineHeight: 1.8,
                    marginBottom: 24,
                  }}
                >
                  {activeAtelier.subtitle}. Drag directly on the canvas to
                  inspect every angle, or switch material finishes live.
                </p>

                <div
                  className="eyebrow"
                  style={{ color: "#9B9287", marginBottom: 10 }}
                >
                  Select Object
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    flexWrap: "wrap",
                    marginBottom: 22,
                  }}
                >
                  {ATELIER_ITEMS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`atelier-tab ${atelierIdx === idx ? "active" : ""}`}
                      onClick={() => setAtelierIdx(idx)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div
                  className="eyebrow"
                  style={{ color: "#9B9287", marginBottom: 10 }}
                >
                  Material Finish · {atelierFinish}
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    flexWrap: "wrap",
                    marginBottom: 28,
                  }}
                >
                  {ATELIER_FINISHES.map((fin) => (
                    <button
                      key={fin}
                      type="button"
                      className={`atelier-tab ${atelierFinish === fin ? "active" : ""}`}
                      onClick={() => setAtelierFinish(fin)}
                    >
                      {fin}
                    </button>
                  ))}
                </div>

                <Link className="btn btn-gold" href={activeAtelier.href}>
                  Shop {activeAtelier.label} ↗
                </Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Special Offers & Discounts */}
        <section className="section">
          <div className="wrap">
            <Reveal>
              <div className="offers-strip">
                <div>
                  <span className="eyebrow" style={{ color: "#C8A97E" }}>
                    Private Privilege · Limited Time
                  </span>
                  <h2
                    className="serif"
                    style={{
                      fontSize: "clamp(28px, 3.6vw, 42px)",
                      fontWeight: 400,
                      margin: "10px 0 8px",
                    }}
                  >
                    Special offers &amp; seasonal privileges.
                  </h2>
                  <p style={{ color: "#B8B0A6", fontSize: 13, margin: 0 }}>
                    Enjoy an extra 10% off your first order across all eight
                    categories.
                  </p>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div className="coupon-box">
                    <span>CODE: WELCOME10</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-gold"
                    onClick={() => {
                      navigator.clipboard?.writeText("WELCOME10");
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 2200);
                    }}
                  >
                    {copiedCode ? "Copied ✓" : "Copy Code"}
                  </button>
                </div>
              </div>
            </Reveal>

            <StaggerGrid className="grid-products">
              {offerProducts.map((p) => (
                <StaggerItem key={p.id}>
                  <ProductCard product={p} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>

        {/* Interactive 3D Promotional Banners */}
        <section className="section" style={{ paddingTop: 0 }}>
          <Reveal>
            <div
              className="wrap"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
                gap: 22,
              }}
            >
              <TiltBanner backgroundImage="linear-gradient(to top, rgba(11,11,12,.78), rgba(11,11,12,.22)), url(https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1000)">
                <span className="eyebrow" style={{ color: "#DFC094" }}>
                  The style journal
                </span>
                <h2
                  className="serif"
                  style={{ fontSize: 38, fontWeight: 400, margin: "9px 0" }}
                >
                  New season,
                  <br />
                  new stories.
                </h2>
                <Link className="btn btn-gold" href="/category/womens">
                  Discover more
                </Link>
              </TiltBanner>

              <TiltBanner backgroundImage="linear-gradient(to top, rgba(11,11,12,.8), rgba(11,11,12,.28)), url(https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1000)">
                <span className="eyebrow" style={{ color: "#DFC094" }}>
                  Technology, thoughtfully
                </span>
                <h2
                  className="serif"
                  style={{ fontSize: 38, fontWeight: 400, margin: "9px 0" }}
                >
                  Everyday,
                  <br />
                  elevated.
                </h2>
                <Link className="btn btn-gold" href="/category/electronics">
                  Explore tech
                </Link>
              </TiltBanner>
            </div>
          </Reveal>
        </section>

        {/* Reseller Callout */}
        <section className="section" style={{ paddingTop: 0 }}>
          <Reveal>
            <div
              className="wrap"
              style={{
                textAlign: "center",
                padding: "52px 20px",
                background: "#EFECE6",
                border: "1px solid var(--line)",
              }}
            >
              <span className="eyebrow">
                A marketplace with more possibility
              </span>
              <h2
                className="serif"
                style={{ fontSize: 42, fontWeight: 400, margin: "12px 0" }}
              >
                Good things travel further.
              </h2>
              <p className="muted" style={{ fontSize: 13 }}>
                Share the pieces you love. Build your own edit. Earn with every
                connection.
              </p>
              <Link className="btn" href="/portal/reseller">
                Discover reselling ↗
              </Link>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}

export function CatalogPage({
  slug,
  searchTerm = "",
}: {
  slug: string;
  searchTerm?: string;
}) {
  const cat = categories.find((c) => c.slug === slug);
  const [sort, setSort] = useState("popular");
  const [max, setMax] = useState("20000");
  const [term, setTerm] = useState(searchTerm);
  const [selectedColor, setSelectedColor] = useState("ALL");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [topRatedOnly, setTopRatedOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const categoryProducts = useMemo(
    () =>
      products.filter((p) =>
        cat
          ? p.category === slug
          : selectedCategory === "ALL" || p.category === selectedCategory,
      ),
    [cat, slug, selectedCategory],
  );

  const availableColors = useMemo(() => {
    const set = new Set<string>();
    categoryProducts.forEach((p) => p.colors.forEach((c) => set.add(c)));
    return Array.from(set).slice(0, 8);
  }, [categoryProducts]);

  const [previewColor, setPreviewColor] = useState(
    availableColors[0] || "Onyx",
  );

  useEffect(() => {
    setSelectedColor("ALL");
    setInStockOnly(false);
    setTopRatedOnly(false);
    setPreviewColor(availableColors[0] || "Onyx");
  }, [slug, availableColors]);

  const list = useMemo(
    () =>
      categoryProducts
        .filter(
          (p) =>
            p.name.toLowerCase().includes(term.toLowerCase()) &&
            p.price <= Number(max) &&
            (selectedColor === "ALL" || p.colors.includes(selectedColor)) &&
            (!inStockOnly || p.stock > 0) &&
            (!topRatedOnly || p.rating >= 4.5),
        )
        .sort((a, b) =>
          sort === "low"
            ? a.price - b.price
            : sort === "high"
              ? b.price - a.price
              : b.rating - a.rating,
        ),
    [
      categoryProducts,
      term,
      max,
      selectedColor,
      inStockOnly,
      topRatedOnly,
      sort,
    ],
  );

  const hasActiveFilters =
    term.trim() !== "" ||
    max !== "20000" ||
    selectedColor !== "ALL" ||
    selectedCategory !== "ALL" ||
    inStockOnly ||
    topRatedOnly;

  const resetFilters = () => {
    setTerm("");
    setMax("20000");
    setSelectedColor("ALL");
    setSelectedCategory("ALL");
    setInStockOnly(false);
    setTopRatedOnly(false);
    setSort("popular");
  };

  return (
    <>
      <Header />
      <main className="wrap">
        <div
          style={{
            padding: "30px 0 22px",
            borderBottom: cat ? `3px solid ${cat.accent}` : undefined,
          }}
        >
          <div className="eyebrow">Drapexis / {cat?.name || "Search"}</div>
          <h1
            className="serif"
            style={{ fontSize: 48, fontWeight: 400, margin: "10px 0" }}
          >
            {cat?.name || "Search the edit"}
          </h1>
          <p className="muted" style={{ fontSize: 13 }}>
            {cat?.description || "Find the pieces that feel like you."}
          </p>
        </div>

        {/* Category 3D Split Hero: Interactive Tilt Banner + Live 3D Studio */}
        {cat && (
          <Reveal>
            <div className="cat-hero-grid">
              <TiltBanner
                backgroundImage={`linear-gradient(to top, rgba(11,11,12,.76), rgba(11,11,12,.2)), url(${cat.banner})`}
              >
                <span className="eyebrow" style={{ color: "#DFC094" }}>
                  The Drapexis collection
                </span>
                <h2
                  className="serif"
                  style={{ fontSize: 40, fontWeight: 400, margin: "8px 0" }}
                >
                  {cat.name}, reimagined.
                </h2>
                <p
                  style={{
                    color: "#D8CFC3",
                    fontSize: 12,
                    margin: 0,
                    maxWidth: 360,
                  }}
                >
                  {cat.description}
                </p>
              </TiltBanner>

              <div
                className="cat-3d-card"
                style={{ borderTop: `3px solid ${cat.accent}` }}
              >
                <div className="cat-3d-canvas">
                  <Product3DViewer
                    category={cat.slug}
                    colorName={previewColor}
                  />
                </div>
                <div className="cat-3d-bar">
                  <span
                    className="eyebrow"
                    style={{ color: "#C8A97E", fontSize: 9 }}
                  >
                    3D Preview
                  </span>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {availableColors.slice(0, 4).map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`cat-swatch-btn ${previewColor === c ? "active" : ""}`}
                        onClick={() => setPreviewColor(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        )}

        {/* Primary Filter Bar */}
        <div className="filterbar">
          <div
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <input
              className="field"
              placeholder="Search in category"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              aria-label="Filter products by name"
            />
            <select
              className="field"
              value={max}
              onChange={(e) => setMax(e.target.value)}
              aria-label="Maximum price"
            >
              <option value="20000">Any price</option>
              <option value="2000">Under ₹2,000</option>
              <option value="4000">Under ₹4,000</option>
              <option value="6000">Under ₹6,000</option>
            </select>
            {!cat && (
              <select
                className="field"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="ALL">All categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          <select
            className="field"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
          >
            <option value="popular">Most popular</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>

        {/* Category-Based Filter Chips */}
        <div className="filter-chips">
          <button
            type="button"
            className={`filter-chip ${selectedColor === "ALL" ? "active" : ""}`}
            onClick={() => setSelectedColor("ALL")}
          >
            All finishes
          </button>
          {availableColors.map((c) => (
            <button
              key={c}
              type="button"
              className={`filter-chip ${selectedColor === c ? "active" : ""}`}
              onClick={() => {
                setSelectedColor(c);
                setPreviewColor(c);
              }}
            >
              {c}
            </button>
          ))}
          <button
            type="button"
            className={`filter-chip ${inStockOnly ? "active" : ""}`}
            onClick={() => setInStockOnly((v) => !v)}
          >
            In stock only
          </button>
          <button
            type="button"
            className={`filter-chip ${topRatedOnly ? "active" : ""}`}
            onClick={() => setTopRatedOnly((v) => !v)}
          >
            4.5★ &amp; up
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              style={{
                border: 0,
                background: "transparent",
                fontSize: 11,
                textDecoration: "underline",
                color: "var(--muted)",
                marginLeft: 6,
              }}
            >
              Reset filters
            </button>
          )}
        </div>

        <p className="muted" style={{ fontSize: 11, marginBottom: 20 }}>
          {list.length} pieces to discover
        </p>

        {list.length ? (
          <StaggerGrid className="grid-products">
            {list.map((p) => (
              <StaggerItem key={p.id}>
                <ProductCard product={p} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        ) : (
          <div className="empty">
            No pieces found.{" "}
            <button
              type="button"
              onClick={resetFilters}
              style={{
                border: 0,
                background: "transparent",
                textDecoration: "underline",
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

const FASHION_CATS = ["mens", "womens", "kids", "girls"];

const MODEL_PREVIEWS = {
  female: {
    label: "Female Model Preview",
    image:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1000",
    caption: "Model is 5'8\" (173 cm) wearing size M · Tailored drape fit",
  },
  male: {
    label: "Male Model Preview",
    image:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1000",
    caption: "Model is 6'0\" (183 cm) wearing size L · Structured silhouette",
  },
};

export function ProductPage({ slug }: { slug: string }) {
  const product = products.find((p) => p.slug === slug) || products[0];
  const cat = categories.find((c) => c.slug === product.category);
  const isFashion = FASHION_CATS.includes(product.category);
  const hasSizeChart = isFashion || product.category === "footwear-accessories";

  const gallery = useMemo(
    () => [
      { label: "Primary View", src: product.image },
      {
        label: "Editorial Angle",
        src:
          cat?.banner ||
          "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900",
      },
      {
        label: "Material Detail",
        src: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=900",
      },
      {
        label: "Studio Context",
        src: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900",
      },
    ],
    [product.image, cat?.banner],
  );

  const [mediaMode, setMediaMode] = useState<"photos" | "3d" | "model">(
    "photos",
  );
  const [activeImg, setActiveImg] = useState(0);
  const [modelGender, setModelGender] = useState<"female" | "male">(
    product.category === "mens" ? "male" : "female",
  );
  const [size, setSize] = useState(product.sizes[0]);
  const [color, setColor] = useState(product.colors[0]);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 50,
    y: 50,
  });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [tryOnOpen, setTryOnOpen] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setSize(product.sizes[0]);
    setColor(product.colors[0]);
    setQty(1);
    setActiveImg(0);
    setMediaMode("photos");
  }, [product]);

  const discountPct =
    product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100,
        )
      : 0;

  const similar = useMemo(
    () =>
      products
        .filter((p) => p.category === product.category && p.id !== product.id)
        .slice(0, 4),
    [product],
  );

  const addToBag = (goCheckout = false) => {
    const cart: CartItem[] = JSON.parse(
      localStorage.getItem("drapexis-cart") || "[]",
    );
    const old = cart.find(
      (x) => x.productId === product.id && x.size === size && x.color === color,
    );
    if (old)
      old.quantity += qty; // <-- CHANGED FROM old.quantity++
    else
      cart.push({
        productId: product.id,
        quantity: qty, // <-- CHANGED FROM 1
        size,
        color,
        resellerRef: localStorage.getItem("drapexis-reseller-ref") || undefined,
      });
    localStorage.setItem("drapexis-cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("storage"));
    if (goCheckout) {
      window.location.href = "/checkout";
    } else {
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    }
  };

  const activePhotoSrc =
    mediaMode === "model"
      ? MODEL_PREVIEWS[modelGender].image
      : gallery[activeImg]?.src || product.image;

  const specs = [
    { label: "SKU", value: `DRX-${product.id.toUpperCase()}` },
    { label: "Category", value: cat?.name || product.category },
    { label: "Available Finishes", value: product.colors.join(", ") },
    { label: "Available Sizes", value: product.sizes.join(", ") },
    {
      label: "Craft & Care",
      value: isFashion
        ? "Atelier-grade weave · Dry clean or gentle cold wash"
        : "Precision-finished build · 1-year Drapexis care",
    },
    { label: "Dispatch", value: "Ships within 24 hours · Insured delivery" },
  ];

  const sampleReviews = [
    {
      author: "Aarav M.",
      rating: 5,
      title: "Exceptional finish and packaging",
      body: "The quality exceeded expectations—looks even better in person than in the 3D viewer.",
    },
    {
      author: "Meera K.",
      rating: 5,
      title: "True to size & fast delivery",
      body: "Used the size chart before ordering and the fit is spot on. Arrived in two days.",
    },
    {
      author: "Rohan S.",
      rating: 4,
      title: "Refined everyday essential",
      body: "Clean silhouette and solid build. Would happily order from this seller again.",
    },
  ];

  return (
    <>
      <Header />
      <main className="wrap">
        <div className="eyebrow" style={{ paddingTop: 24 }}>
          <Link href="/">Home</Link> /{" "}
          <Link href={`/category/${product.category}`}>
            {cat?.name || product.category}
          </Link>{" "}
          / {product.name}
        </div>

        <section className="pdp-grid">
          {/* Left: Multi-Image Gallery, Hover Zoom, Model Preview & 3D Studio */}
          <div>
            <div className="pdp-media-tabs">
              <button
                type="button"
                className={`pdp-media-tab ${mediaMode === "photos" ? "active" : ""}`}
                onClick={() => setMediaMode("photos")}
              >
                Photos ({gallery.length})
              </button>
              <button
                type="button"
                className={`pdp-media-tab ${mediaMode === "3d" ? "active" : ""}`}
                onClick={() => setMediaMode("3d")}
              >
                360° 3D Studio
              </button>
              {isFashion && (
                <button
                  type="button"
                  className={`pdp-media-tab ${mediaMode === "model" ? "active" : ""}`}
                  onClick={() => setMediaMode("model")}
                >
                  Model Preview
                </button>
              )}
            </div>

            <div
              className={`pdp-stage ${mediaMode === "3d" ? "is-3d" : ""}`}
              onMouseMove={(e) => {
                if (mediaMode === "3d") return;
                const rect = e.currentTarget.getBoundingClientRect();
                setZoom({
                  active: true,
                  x: ((e.clientX - rect.left) / rect.width) * 100,
                  y: ((e.clientY - rect.top) / rect.height) * 100,
                });
              }}
              onMouseLeave={() => setZoom({ active: false, x: 50, y: 50 })}
              onClick={() => {
                if (mediaMode !== "3d") setLightboxOpen(true);
              }}
            >
              {mediaMode === "3d" ? (
                <Product3DViewer
                  category={product.category}
                  colorName={color}
                />
              ) : (
                <>
                  <img
                    src={activePhotoSrc}
                    alt={product.name}
                    style={{
                      transform: zoom.active ? "scale(1.85)" : "scale(1)",
                      transformOrigin: `${zoom.x}% ${zoom.y}%`,
                    }}
                  />
                  <span
                    className="pill"
                    style={{
                      position: "absolute",
                      bottom: 12,
                      right: 12,
                      pointerEvents: "none",
                    }}
                  >
                    Hover to zoom · Click to expand
                  </span>
                </>
              )}
            </div>

            {mediaMode === "photos" && (
              <div className="pdp-thumbs">
                {gallery.map((item, idx) => (
                  <button
                    key={item.label}
                    type="button"
                    className={`pdp-thumb ${activeImg === idx ? "active" : ""}`}
                    onClick={() => setActiveImg(idx)}
                    aria-label={item.label}
                  >
                    <img src={item.src} alt={item.label} />
                  </button>
                ))}
              </div>
            )}

            {mediaMode === "model" && isFashion && (
              <div
                style={{
                  marginTop: 12,
                  padding: 14,
                  border: "1px solid var(--line)",
                  background: "#FFFFFF",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", gap: 8 }}>
                  {(["female", "male"] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`pdp-chip ${modelGender === g ? "active" : ""}`}
                      onClick={() => setModelGender(g)}
                    >
                      {g === "female" ? "Female Model" : "Male Model"}
                    </button>
                  ))}
                </div>
                <span className="muted" style={{ fontSize: 11 }}>
                  {MODEL_PREVIEWS[modelGender].caption}
                </span>
              </div>
            )}
          </div>

          {/* Right: Product Info, Variants, Actions, Specs & Seller */}
          <div>
            {product.badge && (
              <span className="pill" style={{ marginBottom: 12 }}>
                {product.badge}
              </span>
            )}
            <h1
              className="serif"
              style={{ fontSize: 40, fontWeight: 400, margin: "8px 0 10px" }}
            >
              {product.name}
            </h1>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                fontSize: 12,
                marginBottom: 16,
              }}
            >
              <span>
                ★ <strong>{product.rating}</strong> ({product.reviews} reviews)
              </span>
              <span
                style={{
                  color: product.stock ? "#5B6E5D" : "#9E4B4B",
                  fontWeight: 500,
                }}
              >
                {product.stock
                  ? `In stock · ${product.stock} available`
                  : "Out of stock"}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                marginBottom: 18,
              }}
            >
              <span style={{ fontSize: 26, fontWeight: 600 }}>
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              <span className="old-price" style={{ fontSize: 15 }}>
                ₹{product.originalPrice.toLocaleString("en-IN")}
              </span>
              {discountPct > 0 && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#9A7B56",
                    letterSpacing: ".08em",
                  }}
                >
                  SAVE {discountPct}%
                </span>
              )}
            </div>

            <p
              className="muted"
              style={{ fontSize: 13, lineHeight: 1.8, marginBottom: 22 }}
            >
              {product.description}
            </p>

            {/* Colour Selector */}
            <div style={{ marginBottom: 18 }}>
              <div className="field-label" style={{ marginTop: 0 }}>
                Colour · {color}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`pdp-chip ${color === c ? "active" : ""}`}
                    onClick={() => setColor(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selector + Size Chart */}
            <div style={{ marginBottom: 24 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div className="field-label" style={{ marginTop: 0 }}>
                  Size · {size}
                </div>
                {hasSizeChart && (
                  <button
                    type="button"
                    onClick={() => setSizeChartOpen(true)}
                    style={{
                      border: 0,
                      background: "transparent",
                      fontSize: 11,
                      textDecoration: "underline",
                      color: "var(--muted)",
                    }}
                  >
                    Size chart
                  </button>
                )}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`pdp-chip ${size === s ? "active" : ""}`}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector */}
            <div style={{ marginBottom: 22 }}>
              <div className="field-label" style={{ marginTop: 0 }}>
                Quantity
              </div>
              <div className="qty-stepper">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={qty >= Math.max(1, product.stock)}
                  onClick={() =>
                    setQty((q) => Math.min(Math.max(1, product.stock), q + 1))
                  }
                >
                  +
                </button>
              </div>
            </div>

            {/* Primary CTAs */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
                marginBottom: 26,
              }}
            >
              <button
                type="button"
                className="btn"
                disabled={!product.stock}
                onClick={() => addToBag(false)}
                style={{ padding: "15px 18px" }}
              >
                {added ? "Added to bag ✓" : "Add to bag"}
              </button>
              {isFashion && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setTryOnOpen(true)}
                  style={{ width: "100%", marginBottom: 22 }}
                >
                  ✦ Try On with AI
                </button>
              )}
              <button
                type="button"
                className="btn btn-gold"
                disabled={!product.stock}
                onClick={() => addToBag(true)}
                style={{ padding: "15px 18px" }}
              >
                Buy now ↗
              </button>
            </div>

            {/* Specifications */}
            <div>
              <span className="eyebrow">Specifications</span>
              <div className="pdp-specs">
                {specs.map((sp) => (
                  <div key={sp.label} className="pdp-spec-item">
                    <div
                      className="muted"
                      style={{
                        fontSize: 10,
                        letterSpacing: ".12em",
                        textTransform: "uppercase",
                        marginBottom: 4,
                      }}
                    >
                      {sp.label}
                    </div>
                    <div style={{ fontSize: 12 }}>{sp.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Seller Information Card */}
            <div className="pdp-seller-card">
              <div>
                <span className="eyebrow" style={{ color: "#9A7B56" }}>
                  Verified Seller
                </span>
                <div style={{ fontSize: 16, fontWeight: 500, marginTop: 4 }}>
                  {product.seller}
                </div>
                <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>
                  ★ 4.9 Seller Rating · 99% On-time dispatch
                </div>
              </div>
              <Link href="/portal/seller" className="btn btn-outline">
                Seller studio
              </Link>
            </div>
          </div>
        </section>

        {/* Customer Ratings & Reviews */}
        <section
          className="section"
          style={{ borderTop: "1px solid var(--line)" }}
        >
          <Reveal>
            <div className="section-head">
              <div>
                <span className="eyebrow">Customer feedback</span>
                <h2>
                  Rated ★ {product.rating} from {product.reviews} reviews
                </h2>
              </div>
            </div>
            <div className="pdp-reviews-grid">
              {sampleReviews.map((rev) => (
                <article key={rev.author} className="pdp-review-card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 11,
                      marginBottom: 8,
                    }}
                  >
                    <strong>{rev.author}</strong>
                    <span style={{ color: "#9A7B56" }}>
                      {"★".repeat(rev.rating)}
                    </span>
                  </div>
                  <div
                    style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}
                  >
                    {rev.title}
                  </div>
                  <p
                    className="muted"
                    style={{ fontSize: 12, lineHeight: 1.7, margin: 0 }}
                  >
                    {rev.body}
                  </p>
                </article>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Similar Products */}
        {similar.length > 0 && (
          <section
            className="section"
            style={{ borderTop: "1px solid var(--line)" }}
          >
            <div className="section-head">
              <div>
                <span className="eyebrow">You may also like</span>
                <h2>Similar pieces</h2>
              </div>
            </div>
            <div className="grid-products">
              {similar.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Click-to-Expand Image Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            className="pdp-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
          >
            <motion.img
              src={activePhotoSrc}
              alt={product.name}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              style={{
                maxWidth: "90vw",
                maxHeight: "88vh",
                objectFit: "contain",
                border: "1px solid rgba(200,169,126,.35)",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <VirtualTryOnModal
        open={tryOnOpen}
        onClose={() => setTryOnOpen(false)}
        productName={product.name}
        productImage={product.image}
        category={product.category}
      />

      {/* Size Chart Modal */}
      <AnimatePresence>
        {sizeChartOpen && (
          <motion.div
            className="pdp-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSizeChartOpen(false)}
          >
            <motion.div
              className="pdp-modal"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 12, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <span className="eyebrow">Drapexis Fit Guide</span>
                  <h3
                    className="serif"
                    style={{ fontSize: 28, margin: "4px 0" }}
                  >
                    Size Chart
                  </h3>
                </div>
                <button
                  type="button"
                  className="pdp-chip"
                  onClick={() => setSizeChartOpen(false)}
                >
                  Close ✕
                </button>
              </div>
              <table className="size-table">
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>Chest (in)</th>
                    <th>Waist (in)</th>
                    <th>Length (in)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>S</td>
                    <td>36 – 38</td>
                    <td>28 – 30</td>
                    <td>27</td>
                  </tr>
                  <tr>
                    <td>M</td>
                    <td>38 – 40</td>
                    <td>30 – 32</td>
                    <td>28</td>
                  </tr>
                  <tr>
                    <td>L</td>
                    <td>40 – 42</td>
                    <td>32 – 34</td>
                    <td>29</td>
                  </tr>
                  <tr>
                    <td>XL</td>
                    <td>42 – 44</td>
                    <td>34 – 36</td>
                    <td>30</td>
                  </tr>
                </tbody>
              </table>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </>
  );
}

const ROLE_META: Record<
  Role,
  { label: string; tagline: string; perk: string }
> = {
  CUSTOMER: {
    label: "Customer",
    tagline: "Curated fashion, design, and everyday essentials.",
    perk: "Save your wishlist, track orders live, and enjoy complimentary delivery over ₹2,499.",
  },
  SELLER: {
    label: "Seller",
    tagline: "Showcase your collection on a luxury stage.",
    perk: "Publish products, manage live inventory, and track storefront performance in one studio.",
  },
  RESELLER: {
    label: "Reseller",
    tagline: "Curate your own edit and earn on every share.",
    perk: "Set custom margins, generate tracked referral links, and monitor payouts in real time.",
  },
  ADMIN: {
    label: "Admin",
    tagline: "Full marketplace operations at a glance.",
    perk: "Oversee orders, approve sellers, and manage catalog records from a unified console.",
  },
};

export function AccountPage({ mode }: { mode: string }) {
  const [view, setView] = useState<"login" | "register" | "forgot-password">(
    mode === "register"
      ? "register"
      : mode === "forgot-password"
        ? "forgot-password"
        : "login",
  );
  const [role, setRole] = useState<Role>("CUSTOMER");
  const [showPass, setShowPass] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setView(
      mode === "register"
        ? "register"
        : mode === "forgot-password"
          ? "forgot-password"
          : "login",
    );
    setDone(false);
  }, [mode]);

  const roleInfo = ROLE_META[role];

  return (
    <>
      <Header />
      <main className="auth-page">
        <motion.div
          className="auth-shell"
          initial={{ opacity: 0, y: 28, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Left Obsidian Animated Showcase */}
          <div className="auth-visual">
            <motion.div
              className="auth-orb"
              style={{ width: 380, height: 380, right: -120, top: -90 }}
              animate={{ rotate: 360 }}
              transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              className="auth-orb"
              style={{
                width: 260,
                height: 260,
                right: -60,
                top: -30,
                borderStyle: "dashed",
                borderColor: "rgba(200,169,126,.32)",
              }}
              animate={{ rotate: -360 }}
              transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              style={{
                position: "absolute",
                width: 220,
                height: 220,
                left: -60,
                bottom: -60,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(200,169,126,.22) 0%, transparent 70%)",
                pointerEvents: "none",
              }}
              animate={{ scale: [1, 1.18, 1], opacity: [0.55, 0.85, 0.55] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />

            <div style={{ position: "relative", zIndex: 2 }}>
              <span className="eyebrow" style={{ color: "#C8A97E" }}>
                Drapexis Member Access
              </span>
              <div
                className="brand"
                style={{
                  color: "#F5F3EF",
                  fontSize: 34,
                  marginTop: 14,
                  display: "block",
                }}
              >
                Drape<span>xis</span>
              </div>
            </div>

            <div style={{ position: "relative", zIndex: 2, marginTop: 32 }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={role}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      fontSize: 10,
                      letterSpacing: ".18em",
                      textTransform: "uppercase",
                      color: "#0B0B0C",
                      background: "#C8A97E",
                      padding: "5px 10px",
                      fontWeight: 600,
                      marginBottom: 16,
                    }}
                  >
                    {roleInfo.label} Workspace
                  </span>
                  <h2
                    className="serif"
                    style={{
                      fontSize: "clamp(26px, 3vw, 34px)",
                      fontWeight: 400,
                      lineHeight: 1.18,
                      margin: "0 0 14px",
                      color: "#F5F3EF",
                    }}
                  >
                    {roleInfo.tagline}
                  </h2>
                  <p
                    style={{
                      fontSize: 13,
                      lineHeight: 1.75,
                      color: "#B8B0A6",
                      margin: 0,
                      maxWidth: 340,
                    }}
                  >
                    {roleInfo.perk}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div
              style={{
                position: "relative",
                zIndex: 2,
                borderTop: "1px solid rgba(200,169,126,.2)",
                paddingTop: 16,
                marginTop: 28,
                fontSize: 10,
                letterSpacing: ".16em",
                textTransform: "uppercase",
                color: "#9B9287",
              }}
            >
              Crafted for the everyday extraordinary
            </div>
          </div>

          {/* Right Animated Form Pane */}
          <div className="auth-form-pane">
            {view !== "forgot-password" && !done && (
              <div className="auth-tabs" role="tablist">
                {(["login", "register"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={view === tab}
                    className={`auth-tab-btn ${view === tab ? "active" : ""}`}
                    onClick={() => setView(tab)}
                  >
                    {view === tab && (
                      <motion.span
                        layoutId="auth-tab"
                        className="auth-tab-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}
                    {tab === "login" ? "Sign in" : "Create account"}
                  </button>
                ))}
              </div>
            )}

            <AnimatePresence mode="wait">
              {done ? (
                <motion.div
                  key="done"
                  role="status"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  style={{ textAlign: "center", padding: "24px 0" }}
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 18,
                      delay: 0.1,
                    }}
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: "50%",
                      background: "#0B0B0C",
                      color: "#C8A97E",
                      border: "1px solid #C8A97E",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 26,
                      margin: "0 auto 20px",
                    }}
                  >
                    ✓
                  </motion.div>
                  <span className="eyebrow">Access granted</span>
                  <h2
                    className="serif"
                    style={{ fontSize: 34, fontWeight: 400, margin: "10px 0" }}
                  >
                    You&apos;re all set.
                  </h2>
                  <p
                    className="muted"
                    style={{ fontSize: 13, lineHeight: 1.7, marginBottom: 26 }}
                  >
                    {view === "forgot-password"
                      ? "Reset instructions have been prepared for your email."
                      : `Signed in as ${roleInfo.label} (demo mode). Ready to explore your workspace.`}
                  </p>
                  <Link
                    className="btn btn-gold"
                    style={{ width: "100%" }}
                    href={`/portal/${role.toLowerCase()}`}
                  >
                    Continue to {roleInfo.label} portal ↗
                  </Link>
                </motion.div>
              ) : (
                <motion.form
                  key={view}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -14 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const emailInput = form.querySelector(
                      'input[type="email"]',
                    ) as HTMLInputElement | null;
                    await fetch("/api/auth/session", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        role,
                        email: emailInput?.value || "",
                      }),
                    });
                    localStorage.setItem("drapexis-role", role);
                    setDone(true);
                  }}
                >
                  <span className="eyebrow">Your Drapexis account</span>
                  <h1
                    className="serif"
                    style={{
                      fontSize: 36,
                      fontWeight: 400,
                      margin: "8px 0 6px",
                    }}
                  >
                    {view === "register"
                      ? "Create your account."
                      : view === "forgot-password"
                        ? "Reset your password."
                        : "Welcome back."}
                  </h1>
                  <p
                    className="muted"
                    style={{ fontSize: 12, margin: "0 0 20px" }}
                  >
                    A considered experience, from discovery to delivery.
                  </p>

                  {view !== "forgot-password" && (
                    <div style={{ marginBottom: 16 }}>
                      <div className="field-label" style={{ marginTop: 0 }}>
                        Continue as
                      </div>
                      <div className="role-grid">
                        {(
                          ["CUSTOMER", "SELLER", "RESELLER", "ADMIN"] as Role[]
                        ).map((r) => (
                          <button
                            key={r}
                            type="button"
                            className={`role-btn ${role === r ? "active" : ""}`}
                            onClick={() => setRole(r)}
                          >
                            {role === r && (
                              <motion.span
                                layoutId="role-pill"
                                className="role-pill-bg"
                                transition={{
                                  type: "spring",
                                  stiffness: 400,
                                  damping: 30,
                                }}
                              />
                            )}
                            {ROLE_META[r].label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {view === "register" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <label className="field-label">Full name</label>
                      <input
                        className="auth-input"
                        required
                        placeholder="Your name"
                      />
                      <label className="field-label">Mobile number</label>
                      <input
                        className="auth-input"
                        required
                        pattern="[0-9]{10}"
                        placeholder="10-digit mobile"
                      />
                    </motion.div>
                  )}

                  <label className="field-label">Email address</label>
                  <input
                    type="email"
                    className="auth-input"
                    required
                    placeholder="you@example.com"
                  />

                  {view !== "forgot-password" && (
                    <>
                      <label className="field-label">Password</label>
                      <div style={{ position: "relative" }}>
                        <input
                          type={showPass ? "text" : "password"}
                          minLength={8}
                          className="auth-input"
                          style={{ paddingRight: 64 }}
                          required
                          placeholder="At least 8 characters"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((v) => !v)}
                          style={{
                            position: "absolute",
                            right: 12,
                            top: "50%",
                            transform: "translateY(-50%)",
                            border: 0,
                            background: "transparent",
                            fontSize: 10,
                            letterSpacing: ".12em",
                            textTransform: "uppercase",
                            color: "var(--muted)",
                          }}
                        >
                          {showPass ? "Hide" : "Show"}
                        </button>
                      </div>
                    </>
                  )}

                  <motion.button
                    type="submit"
                    className="btn"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    style={{
                      width: "100%",
                      marginTop: 24,
                      padding: "15px 20px",
                    }}
                  >
                    {view === "register"
                      ? "Create account ↗"
                      : view === "forgot-password"
                        ? "Send reset link ↗"
                        : "Sign in ↗"}
                  </motion.button>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 11,
                      marginTop: 18,
                      color: "var(--muted)",
                    }}
                  >
                    {view === "forgot-password" ? (
                      <button
                        type="button"
                        onClick={() => setView("login")}
                        style={{
                          border: 0,
                          background: "transparent",
                          padding: 0,
                          textDecoration: "underline",
                        }}
                      >
                        ← Back to sign in
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setView(view === "login" ? "register" : "login")
                          }
                          style={{
                            border: 0,
                            background: "transparent",
                            padding: 0,
                            textDecoration: "underline",
                          }}
                        >
                          {view === "login"
                            ? "New here? Create account"
                            : "Already have an account? Sign in"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setView("forgot-password")}
                          style={{
                            border: 0,
                            background: "transparent",
                            padding: 0,
                            textDecoration: "underline",
                          }}
                        >
                          Forgot password?
                        </button>
                      </>
                    )}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </main>
      <Footer />
    </>
  );
}

const SAVED_ADDRESSES = [
  {
    id: "home",
    label: "Home · Default",
    name: "Aarav Sharma",
    phone: "9876543210",
    line: "42 Indiranagar 100ft Rd, Bengaluru, Karnataka 560038",
  },
  {
    id: "work",
    label: "Work Studio",
    name: "Aarav Sharma",
    phone: "9876543210",
    line: "Tower B, Koramangala 4th Block, Bengaluru 560034",
  },
];

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if ((window as unknown as { Razorpay?: unknown }).Razorpay)
      return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CartPage({ mode = "cart" }: { mode?: string }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ordersList, setOrdersList] = useState<
    { id: string; total: number; status: string; date?: string }[]
  >([]);
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    pct: number;
  } | null>(null);
  const [address, setAddress] = useState("home");
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "COD">(
    "RAZORPAY",
  );
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<{
    id: string;
    total: number;
    paymentMethod: string;
    paymentId: string;
    verified: boolean;
    addressLine: string;
  } | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setItems(JSON.parse(localStorage.getItem("drapexis-cart") || "[]"));
    setOrdersList(JSON.parse(localStorage.getItem("drapexis-orders") || "[]"));
  }, []);

  const detailed = items
    .map((i) => ({ ...i, p: products.find((p) => p.id === i.productId) }))
    .filter((x) => x.p);

  // Stock validation
  const stockIssues = detailed.filter(
    (x) => !x.p || x.p.stock === 0 || x.quantity > x.p.stock,
  );
  const hasStockError = stockIssues.length > 0;

  const subtotal = detailed.reduce(
    (s, x) => s + (x.p?.price || 0) * x.quantity,
    0,
  );
  const shipping = subtotal > 2499 || subtotal === 0 ? 0 : 99;
  const discount = appliedCoupon
    ? Math.round(subtotal * (appliedCoupon.pct / 100))
    : 0;
  const total = Math.max(0, subtotal + shipping - discount);

  const update = (next: CartItem[]) => {
    setItems(next);
    localStorage.setItem("drapexis-cart", JSON.stringify(next));
    window.dispatchEvent(new Event("storage"));
  };

  const handleApplyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (!code) return;

    // Check Admin-configured coupons first, fallback to WELCOME10
    let adminCoupons: {
      code: string;
      discountPct: number;
      minOrder: number;
      active: boolean;
    }[] = [];
    try {
      const site = JSON.parse(
        localStorage.getItem("drapexis-admin-website") || "null",
      );
      if (site?.coupons) adminCoupons = site.coupons;
    } catch {}

    const matched = adminCoupons.find(
      (c) => c.code.toUpperCase() === code && c.active,
    );
    if (matched) {
      if (subtotal < matched.minOrder) {
        setAppliedCoupon(null);
        setNotice(
          `Minimum order ₹${matched.minOrder} required for ${matched.code}`,
        );
        return;
      }
      setAppliedCoupon({ code: matched.code, pct: matched.discountPct });
      setNotice(`Coupon ${matched.code} applied (${matched.discountPct}% off)`);
      return;
    }

    if (code === "WELCOME10") {
      setAppliedCoupon({ code: "WELCOME10", pct: 10 });
      setNotice("Coupon WELCOME10 applied (10% off)");
    } else {
      setAppliedCoupon(null);
      setNotice("Coupon not recognised or expired");
    }
  };

  const finalizeOrder = (paymentId: string, verified: boolean) => {
    const orderId = `DX-${Date.now().toString().slice(-6)}`;
    const activeRef = getActiveResellerRef();
    const chosenAddr =
      SAVED_ADDRESSES.find((a) => a.id === address) || SAVED_ADDRESSES[0];

    const order = {
      id: orderId,
      total,
      status: "Confirmed",
      date: new Date().toLocaleDateString("en-IN"),
      resellerRef: activeRef?.ref || undefined,
      paymentMethod,
      paymentId,
      paymentVerified: verified,
    };

    const old = JSON.parse(localStorage.getItem("drapexis-orders") || "[]");
    localStorage.setItem("drapexis-orders", JSON.stringify([order, ...old]));

    broadcastNewOrder({
      orderId,
      total,
      customerName: chosenAddr.name,
      customerPhone: chosenAddr.phone,
      shippingAddress: chosenAddr.line,
      itemsSummary:
        detailed.map((x) => `${x.p?.name} × ${x.quantity}`).join(", ") ||
        "Drapexis Order",
      quantity: detailed.reduce((s, x) => s + x.quantity, 0) || 1,
    });

    localStorage.removeItem("drapexis-cart");
    window.dispatchEvent(new Event("storage"));
    setItems([]);
    setConfirmedOrder({
      id: orderId,
      total,
      paymentMethod:
        paymentMethod === "RAZORPAY"
          ? "Razorpay (Test/Sandbox)"
          : "Cash on Delivery",
      paymentId,
      verified,
      addressLine: `${chosenAddr.name} · ${chosenAddr.line}`,
    });
  };

  const handlePlaceOrder = async () => {
    setPayError("");
    if (!items.length || hasStockError) {
      setPayError(
        "Please resolve stock issues in your bag before placing the order.",
      );
      return;
    }

    if (paymentMethod === "COD") {
      finalizeOrder(`COD-${Date.now().toString().slice(-6)}`, true);
      return;
    }

    setPaying(true);
    try {
      // 1. Create Razorpay order on backend
      const createRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total, currency: "INR" }),
      });
      const orderData = await createRes.json();
      if (!createRes.ok) {
        throw new Error(
          orderData.error || "Failed to initialize Razorpay order",
        );
      }

      // 2a. Live Razorpay Test Checkout Modal (when .env.local keys are configured)
      if (orderData.mode === "razorpay_sandbox") {
        const loaded = await loadRazorpayScript();
        if (!loaded) throw new Error("Failed to load Razorpay Checkout SDK");

        const chosenAddr =
          SAVED_ADDRESSES.find((a) => a.id === address) || SAVED_ADDRESSES[0];

        const RazorpayCtor = (
          window as unknown as {
            Razorpay: new (opts: Record<string, unknown>) => {
              open: () => void;
            };
          }
        ).Razorpay;

        const rzp = new RazorpayCtor({
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: "Drapexis",
          description: "Drapexis Sandbox Order",
          order_id: orderData.orderId,
          prefill: {
            name: chosenAddr.name,
            contact: chosenAddr.phone,
          },
          theme: { color: "#121212" },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...response, mode: "razorpay_sandbox" }),
            });
            const verifyData = await verifyRes.json();
            setPaying(false);
            if (verifyRes.ok && verifyData.verified) {
              finalizeOrder(response.razorpay_payment_id, true);
            } else {
              setPayError(
                verifyData.error || "Payment signature verification failed.",
              );
            }
          },
          modal: {
            ondismiss: () => setPaying(false),
          },
        });
        rzp.open();
        return;
      }

      // 2b. Demo Sandbox Mode (verifies real HMAC-SHA256 signature on /api/razorpay/verify)
      const verifyRes = await fetch("/api/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: orderData.orderId,
          razorpay_payment_id: orderData.demoPaymentId,
          razorpay_signature: orderData.demoSignature,
          mode: "demo_sandbox",
        }),
      });
      const verifyData = await verifyRes.json();
      setPaying(false);
      if (verifyRes.ok && verifyData.verified) {
        finalizeOrder(orderData.demoPaymentId, true);
      } else {
        setPayError(verifyData.error || "Backend payment verification failed.");
      }
    } catch (err) {
      setPaying(false);
      setPayError(err instanceof Error ? err.message : "Payment failed");
    }
  };

  return (
    <>
      <Header />
      <main className="wrap" style={{ padding: "45px 0 70px" }}>
        <span className="eyebrow">Your selection</span>
        <h1 className="serif" style={{ fontSize: 48, fontWeight: 400 }}>
          {mode === "checkout"
            ? "A few final details."
            : mode === "orders"
              ? "Your orders."
              : "Your bag."}
        </h1>
        {mode === "orders" ? (
          <div className="panel">
            {ordersList.length ? (
              ordersList.map((o) => (
                <div
                  key={o.id}
                  style={{
                    padding: "14px 0",
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <b>{o.id}</b> · ₹{o.total.toLocaleString("en-IN")} ·{" "}
                  <span className="pill">{o.status}</span>
                </div>
              ))
            ) : (
              <div className="empty">Your order history will appear here.</div>
            )}
          </div>
        ) : confirmedOrder ? (
          <div
            className="panel"
            style={{ maxWidth: 640, padding: 28 }}
            role="status"
          >
            <span
              className="pill"
              style={{ background: "#E3F2E8", color: "#2A6B41" }}
            >
              {confirmedOrder.verified
                ? "PAYMENT VERIFIED ON BACKEND · ORDER CONFIRMED"
                : "ORDER CONFIRMED"}
            </span>
            <h2
              className="serif"
              style={{ fontSize: 34, fontWeight: 400, margin: "14px 0 8px" }}
            >
              Thank you. Your order is confirmed.
            </h2>
            <div
              style={{
                marginTop: 16,
                padding: 16,
                background: "#FAF8F5",
                border: "1px solid var(--line)",
                fontSize: 12,
                display: "grid",
                gap: 6,
              }}
            >
              <div>
                <strong>Order Reference:</strong> {confirmedOrder.id}
              </div>
              <div>
                <strong>Amount Paid:</strong> ₹
                {confirmedOrder.total.toLocaleString("en-IN")}
              </div>
              <div>
                <strong>Payment Method:</strong> {confirmedOrder.paymentMethod}
              </div>
              <div>
                <strong>Payment ID:</strong> {confirmedOrder.paymentId}
              </div>
              <div>
                <strong>Delivering To:</strong> {confirmedOrder.addressLine}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                gap: 12,
                marginTop: 22,
                flexWrap: "wrap",
              }}
            >
              <Link className="btn" href="/orders">
                Track Order →
              </Link>
              <Link className="btn btn-outline" href="/">
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0,1.6fr) minmax(270px,.8fr)",
              gap: 35,
              marginTop: 30,
            }}
          >
            <div>
              {hasStockError && (
                <div
                  style={{
                    padding: "12px 14px",
                    marginBottom: 16,
                    background: "#F6E4E4",
                    color: "#8E262E",
                    fontSize: 12,
                  }}
                >
                  Some items exceed available stock or are out of stock. Please
                  adjust quantities before checkout.
                </div>
              )}

              {detailed.length ? (
                detailed.map(
                  ({ p, quantity, ...item }) =>
                    p && (
                      <div
                        key={`${p.id}-${item.size || "default"}-${item.color || "default"}`}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "110px 1fr auto",
                          gap: 18,
                          padding: "18px 0",
                          borderBottom: "1px solid var(--line)",
                        }}
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          style={{
                            width: 110,
                            height: 135,
                            objectFit: "cover",
                          }}
                        />
                        <div>
                          <Link href={`/product/${p.slug}`}>
                            <b style={{ fontSize: 13 }}>{p.name}</b>
                          </Link>
                          <p className="muted" style={{ fontSize: 11 }}>
                            Size: {item.size || "One Size"} · Variant:{" "}
                            {item.color || "Default"} ·{" "}
                            <span
                              style={{
                                color:
                                  p.stock >= quantity ? "#2A6B41" : "#8E262E",
                              }}
                            >
                              {p.stock === 0
                                ? "Out of stock"
                                : p.stock < quantity
                                  ? `Only ${p.stock} left in stock`
                                  : `In stock (${p.stock} available)`}
                            </span>
                          </p>
                          <p style={{ fontSize: 13 }}>
                            ₹{p.price.toLocaleString("en-IN")}
                          </p>
                          <div
                            style={{
                              display: "flex",
                              gap: 12,
                              alignItems: "center",
                            }}
                          >
                            <button
                              className="field"
                              onClick={() =>
                                update(
                                  items.map((x) =>
                                    x.productId === p.id &&
                                    x.size === item.size &&
                                    x.color === item.color
                                      ? {
                                          ...x,
                                          quantity: Math.max(1, x.quantity - 1),
                                        }
                                      : x,
                                  ),
                                )
                              }
                            >
                              −
                            </button>
                            <span style={{ fontSize: 12 }}>{quantity}</span>
                            <button
                              className="field"
                              onClick={() =>
                                update(
                                  items.map((x) =>
                                    x.productId === p.id &&
                                    x.size === item.size &&
                                    x.color === item.color
                                      ? {
                                          ...x,
                                          quantity: Math.min(
                                            p.stock,
                                            x.quantity + 1,
                                          ),
                                        }
                                      : x,
                                  ),
                                )
                              }
                              disabled={quantity >= p.stock}
                            >
                              +
                            </button>
                            <button
                              onClick={() =>
                                update(
                                  items.filter(
                                    (x) =>
                                      !(
                                        x.productId === p.id &&
                                        x.size === item.size &&
                                        x.color === item.color
                                      ),
                                  ),
                                )
                              }
                              style={{
                                border: 0,
                                background: "transparent",
                                fontSize: 11,
                                textDecoration: "underline",
                                cursor: "pointer",
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                        <b style={{ fontSize: 12 }}>
                          ₹{(p.price * quantity).toLocaleString("en-IN")}
                        </b>
                      </div>
                    ),
                )
              ) : (
                <div className="empty">
                  Your bag is waiting for something good.{" "}
                  <p>
                    <Link href="/" className="btn">
                      Explore the edit
                    </Link>
                  </p>
                </div>
              )}

              {mode === "checkout" && (
                <div className="panel" style={{ marginTop: 24 }}>
                  <h3
                    className="serif"
                    style={{ fontSize: 25, fontWeight: 400 }}
                  >
                    Delivery address
                  </h3>
                  <div className="saved-addr-grid">
                    {SAVED_ADDRESSES.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        className={`saved-addr-card ${address === a.id ? "active" : ""}`}
                        onClick={() => setAddress(a.id)}
                      >
                        <div style={{ fontSize: 11, fontWeight: 600 }}>
                          {a.label}
                        </div>
                        <div
                          className="muted"
                          style={{ fontSize: 11, marginTop: 4 }}
                        >
                          {a.name} · {a.phone}
                        </div>
                        <div
                          className="muted"
                          style={{ fontSize: 11, marginTop: 2 }}
                        >
                          {a.line}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="panel" style={{ height: "fit-content" }}>
              <h3
                className="serif"
                style={{ fontSize: 25, fontWeight: 400, marginTop: 0 }}
              >
                Order summary
              </h3>
              <label className="field-label">Coupon code</label>
              <div style={{ display: "flex", gap: 6 }}>
                <input
                  className="field"
                  style={{ width: "100%" }}
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="Try WELCOME10"
                />
                <button
                  type="button"
                  className="btn"
                  style={{ padding: 10 }}
                  onClick={handleApplyCoupon}
                >
                  Apply
                </button>
              </div>
              {notice && (
                <p role="status" className="muted" style={{ fontSize: 11 }}>
                  {notice}
                </p>
              )}

              <div style={{ marginTop: 20, fontSize: 12 }}>
                {[
                  ["Subtotal", subtotal],
                  ["Shipping", shipping],
                  ["Discount", -discount],
                ].map(([k, v]) => (
                  <div
                    key={String(k)}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "9px 0",
                    }}
                  >
                    <span className="muted">{k}</span>
                    <span>₹{Number(v).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  borderTop: "1px solid var(--line)",
                  paddingTop: 16,
                  marginTop: 8,
                }}
              >
                <b>Total Payable</b>
                <b>₹{total.toLocaleString("en-IN")}</b>
              </div>

              {mode === "checkout" ? (
                <>
                  <div className="field-label" style={{ marginTop: 18 }}>
                    Select payment method
                  </div>
                  <div style={{ display: "grid", gap: 8, marginTop: 6 }}>
                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: 10,
                        border:
                          paymentMethod === "RAZORPAY"
                            ? "1px solid #121212"
                            : "1px solid var(--line)",
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="radio"
                        name="payMethod"
                        checked={paymentMethod === "RAZORPAY"}
                        onChange={() => setPaymentMethod("RAZORPAY")}
                      />
                      <span>
                        <strong>Razorpay</strong> (UPI / Card / Netbanking ·
                        Test Mode)
                      </span>
                    </label>
                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: 10,
                        border:
                          paymentMethod === "COD"
                            ? "1px solid #121212"
                            : "1px solid var(--line)",
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="radio"
                        name="payMethod"
                        checked={paymentMethod === "COD"}
                        onChange={() => setPaymentMethod("COD")}
                      />
                      <span>
                        <strong>Cash on Delivery</strong> (Pay on arrival)
                      </span>
                    </label>
                  </div>

                  {payError && (
                    <div
                      style={{
                        marginTop: 12,
                        padding: 10,
                        background: "#F6E4E4",
                        color: "#8E262E",
                        fontSize: 11,
                      }}
                    >
                      {payError}
                    </div>
                  )}

                  <button
                    type="button"
                    className="btn"
                    style={{ width: "100%", marginTop: 18 }}
                    disabled={!items.length || hasStockError || paying}
                    onClick={handlePlaceOrder}
                  >
                    {paying
                      ? "Verifying payment..."
                      : paymentMethod === "RAZORPAY"
                        ? `Pay with Razorpay · ₹${total.toLocaleString("en-IN")}`
                        : `Place COD Order · ₹${total.toLocaleString("en-IN")}`}
                  </button>
                </>
              ) : (
                <Link
                  className="btn"
                  style={{
                    width: "100%",
                    marginTop: 20,
                    opacity: items.length && !hasStockError ? 1 : 0.4,
                    pointerEvents:
                      items.length && !hasStockError ? "auto" : "none",
                  }}
                  href="/checkout"
                >
                  Continue to checkout
                </Link>
              )}
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

export function WishlistPage() {
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(
    () =>
      setSaved(JSON.parse(localStorage.getItem("drapexis-wishlist") || "[]")),
    [],
  );
  const selected = products.filter((p) => saved.includes(p.id));
  return (
    <>
      <Header />
      <main className="wrap" style={{ padding: "48px 0 70px" }}>
        <span className="eyebrow">Your saved edit</span>
        <h1 className="serif" style={{ fontSize: 48, fontWeight: 400 }}>
          The wishlist.
        </h1>
        {selected.length ? (
          <div className="grid-products" style={{ marginTop: 25 }}>
            {selected.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty">
            Your wishlist is waiting for a little inspiration.
            <p>
              <Link className="btn" href="/">
                Explore the edit
              </Link>
            </p>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

const portalNav = {
  customer: ["Overview", "Profile", "Addresses", "Wishlist", "My orders"],
  seller: ["Overview", "Products", "Add product", "Orders", "Store profile"],
  reseller: ["Overview", "Catalogue", "My products", "Orders", "Earnings"],
  admin: [
    "Overview",
    "Customers",
    "Sellers",
    "Resellers",
    "Products",
    "Categories",
    "Orders",
    "Banners & offers",
    "Coupons",
  ],
};

export function PortalPage({
  role,
  section = "overview",
}: {
  role: string;
  section?: string;
}) {
  const r = (
    role.toLowerCase() in portalNav ? role.toLowerCase() : "customer"
  ) as keyof typeof portalNav;
  const title = r.charAt(0).toUpperCase() + r.slice(1);
  const [active, setActive] = useState(section.replaceAll("-", " "));
  const [notice, setNotice] = useState("");
  const [price, setPrice] = useState("2999");
  const [selectedCost, setSelectedCost] = useState(2299);
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<Product[]>(products.slice(0, 6));
  const [portalOrders, setPortalOrders] = useState<Order[]>(initialOrders);
  const [customerOrders, setCustomerOrders] = useState<
    { id: string; total: number; status: string; date?: string }[]
  >([]);

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState(categories[0].slug);
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("20");

  useEffect(() => {
    if (r === "customer") {
      try {
        setCustomerOrders(
          JSON.parse(localStorage.getItem("drapexis-orders") || "[]"),
        );
      } catch {
        setCustomerOrders([]);
      }
    }
  }, [r]);

  const stats =
    r === "seller"
      ? [
          ["Total products", String(rows.length)],
          ["Active products", String(rows.filter((x) => x.stock > 0).length)],
          ["Pending approval", "4"],
          ["Total orders", "146"],
        ]
      : r === "reseller"
        ? [
            ["Shared products", String(rows.length)],
            ["Total orders", "42"],
            ["Sales generated", "₹86,450"],
            ["Pending earnings", "₹8,250"],
          ]
        : r === "admin"
          ? [
              ["Customers", "2,481"],
              ["Sellers", "128"],
              ["Products", String(products.length)],
              ["Orders", String(portalOrders.length)],
            ]
          : [
              ["Orders", String(customerOrders.length)],
              ["Wishlist", "8"],
              ["Saved addresses", "2"],
              ["Rewards", "₹450"],
            ];

  const menu = portalNav[r];

  return (
    <>
      <Header />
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
            style={{ color: "#C8A97E", margin: "30px 8px 12px" }}
          >
            {title} workspace
          </h3>
          {menu.map((m) => (
            <a
              href={`/portal/${r}/${m.toLowerCase().replaceAll(" ", "-")}`}
              key={m}
              onClick={(e) => {
                e.preventDefault();
                setActive(m.toLowerCase());
                history.pushState(
                  {},
                  "",
                  `/portal/${r}/${m.toLowerCase().replaceAll(" ", "-")}`,
                );
              }}
              style={{
                background:
                  active === m.toLowerCase()
                    ? "rgba(200,169,126,.16)"
                    : "transparent",
                color: active === m.toLowerCase() ? "#C8A97E" : undefined,
              }}
            >
              {m}
            </a>
          ))}
          <button
            type="button"
            className="btn btn-outline"
            style={{
              width: "100%",
              marginTop: 35,
              padding: "10px 14px",
              fontSize: 10,
              color: "#F5F3EF",
              borderColor: "rgba(245,243,239,.25)",
            }}
            onClick={async () => {
              await fetch("/api/auth/session", { method: "DELETE" });
              localStorage.removeItem("drapexis-role");
              window.location.href = "/account/login";
            }}
          >
            Sign out ↗
          </button>
        </aside>
        <main className="portal-main">
          <div className="eyebrow">
            {title} portal / {active}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 15,
              flexWrap: "wrap",
            }}
          >
            <h1
              className="serif"
              style={{
                fontSize: 42,
                fontWeight: 400,
                margin: "9px 0 25px",
                textTransform: "capitalize",
              }}
            >
              {active}
            </h1>
            <span className="pill">Demo workspace</span>
          </div>
          <div className="stat-grid">
            {stats.map(([k, v]) => (
              <div className="stat" key={k}>
                <span className="eyebrow">{k}</span>
                <strong>{v}</strong>
                <span className="muted" style={{ fontSize: 10 }}>
                  Across your Drapexis account
                </span>
              </div>
            ))}
          </div>

          {r === "reseller" && (
            <>
              <div className="panel" style={{ marginTop: 18 }}>
                <span className="eyebrow">Margin calculator</span>
                <h2 className="serif" style={{ fontWeight: 400 }}>
                  Set your selling price
                </h2>
                <p className="muted" style={{ fontSize: 12 }}>
                  Base product price ₹{selectedCost.toLocaleString("en-IN")}
                </p>
                <input
                  className="field"
                  type="number"
                  min={selectedCost}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
                <h3 style={{ fontWeight: 400 }}>
                  Estimated gross margin:{" "}
                  <b>
                    ₹
                    {Math.max(0, Number(price) - selectedCost).toLocaleString(
                      "en-IN",
                    )}
                  </b>
                </h3>
                <p className="muted" style={{ fontSize: 11 }}>
                  Estimated gross margin, not guaranteed earnings.
                </p>
                <button
                  className="btn"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `${window.location.origin}/?ref=demo-reseller`,
                    );
                    setNotice("Share link copied with referral code");
                  }}
                >
                  Copy share link
                </button>{" "}
                <button
                  className="btn btn-light"
                  onClick={() => setNotice("WhatsApp share link prepared")}
                >
                  Share via WhatsApp
                </button>
              </div>

              <div className="panel" style={{ marginTop: 18 }}>
                <span className="eyebrow">Discover products</span>
                <h2 className="serif" style={{ fontWeight: 400 }}>
                  Shareable catalogue
                </h2>
                <p className="muted" style={{ fontSize: 12, marginBottom: 16 }}>
                  Pick products from the Drapexis catalogue to calculate margins
                  and generate tracked referral links.
                </p>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
                    gap: 14,
                  }}
                >
                  {products.slice(0, 6).map((p) => (
                    <div
                      key={p.id}
                      style={{
                        border: "1px solid var(--line)",
                        padding: 12,
                        background: "white",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          marginBottom: 4,
                        }}
                      >
                        {p.name}
                      </div>
                      <div
                        className="muted"
                        style={{ fontSize: 11, marginBottom: 10 }}
                      >
                        Base: ₹{p.price.toLocaleString("en-IN")} ·{" "}
                        {categories.find((c) => c.slug === p.category)?.name}
                      </div>
                      <div
                        style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
                      >
                        <button
                          className="btn"
                          style={{ padding: "8px 10px", fontSize: 10 }}
                          onClick={() => {
                            setSelectedCost(p.price);
                            setPrice(String(Math.round(p.price * 1.25)));
                            if (!rows.some((x) => x.id === p.id)) {
                              setRows([p, ...rows]);
                            }
                            setNotice(
                              `Added ${p.name} to your share list & margin calculator`,
                            );
                          }}
                        >
                          Add to edit
                        </button>
                        <button
                          className="btn btn-light"
                          style={{ padding: "8px 10px", fontSize: 10 }}
                          onClick={() => {
                            navigator.clipboard?.writeText(
                              `${window.location.origin}/product/${p.slug}?ref=demo-reseller`,
                            );
                            setNotice(`Copied referral link for ${p.name}`);
                          }}
                        >
                          Copy link
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {(r === "seller" || r === "admin") && (
            <div className="panel" style={{ marginTop: 18 }}>
              <span className="eyebrow">
                {r === "seller" ? "Catalogue management" : "Quick management"}
              </span>
              <h2 className="serif" style={{ fontWeight: 400 }}>
                Add or manage a product
              </h2>
              <form
                className="form-grid"
                onSubmit={(e) => {
                  e.preventDefault();
                  const numPrice = Number(newPrice) || 2499;
                  const created: Product = {
                    id: `DR-${1100 + rows.length}`,
                    slug: newTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                    name: newTitle,
                    category: newCategory,
                    price: numPrice,
                    originalPrice: Math.round(numPrice * 1.3),
                    rating: 5.0,
                    reviews: 0,
                    colors: ["Onyx"],
                    sizes: ["One Size"],
                    stock: Number(newStock) || 10,
                    image: products[0].image,
                    seller: "Your Store",
                    description: "Newly added product.",
                    specs: { Origin: "Made in India" },
                  };
                  setRows([created, ...rows]);
                  setNewTitle("");
                  setNewPrice("");
                  setNotice(
                    `${created.name} added to records (pending backend sync)`,
                  );
                }}
              >
                <div>
                  <label className="field-label">Product name</label>
                  <input
                    className="field"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Product title"
                    style={{ width: "100%" }}
                  />
                </div>
                <div>
                  <label className="field-label">Category</label>
                  <select
                    className="field"
                    style={{ width: "100%" }}
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label">Selling price (₹)</label>
                  <input
                    className="field"
                    required
                    type="number"
                    min="1"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    style={{ width: "100%" }}
                    placeholder="2499"
                  />
                </div>
                <div>
                  <label className="field-label">Inventory</label>
                  <input
                    className="field"
                    required
                    type="number"
                    min="0"
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    style={{ width: "100%" }}
                    placeholder="20"
                  />
                </div>
                <div style={{ gridColumn: "1/-1" }}>
                  <label className="field-label">Description</label>
                  <textarea
                    className="field"
                    required
                    rows={3}
                    style={{ width: "100%" }}
                    placeholder="Describe your product"
                  />
                </div>
                <div style={{ gridColumn: "1/-1" }}>
                  <label className="field-label">Product images</label>
                  <input
                    className="field"
                    type="file"
                    accept="image/*"
                    multiple
                  />
                </div>
                <div style={{ gridColumn: "1/-1" }}>
                  <button className="btn">Save product</button>
                </div>
              </form>
            </div>
          )}

          {(r === "seller" || r === "admin") && (
            <div className="panel" style={{ marginTop: 18 }}>
              <span className="eyebrow">Registration & verification</span>
              <h2 className="serif" style={{ fontWeight: 400 }}>
                {r === "seller"
                  ? "Seller business profile"
                  : "Review marketplace applications"}
              </h2>
              {r === "seller" ? (
                <form
                  className="form-grid"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setNotice("Application submitted — pending approval");
                  }}
                >
                  {[
                    "Business / full name",
                    "Contact person",
                    "Email address",
                    "Mobile number",
                    "Address",
                    "GSTIN (if applicable)",
                  ].map((x) => (
                    <div key={x}>
                      <label className="field-label">{x}</label>
                      <input
                        className="field"
                        style={{ width: "100%" }}
                        required={x !== "GSTIN (if applicable)"}
                        placeholder={x}
                      />
                    </div>
                  ))}
                  <div>
                    <label className="field-label">Business documents</label>
                    <input type="file" className="field" />
                  </div>
                  <div style={{ gridColumn: "1/-1" }}>
                    <button className="btn">Submit for approval</button>
                  </div>
                </form>
              ) : (
                <p className="muted" style={{ fontSize: 12 }}>
                  12 applications awaiting review · Approve or reject from the
                  records below.
                </p>
              )}
            </div>
          )}

          {r === "customer" && (
            <div className="panel" style={{ marginTop: 18 }}>
              <h2 className="serif" style={{ fontWeight: 400 }}>
                Your profile
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setNotice("Profile saved");
                }}
                className="form-grid"
              >
                {["Full name", "Email address", "Mobile number"].map((x) => (
                  <div key={x}>
                    <label className="field-label">{x}</label>
                    <input
                      className="field"
                      required
                      style={{ width: "100%" }}
                      placeholder={x}
                    />
                  </div>
                ))}
                <div style={{ gridColumn: "1/-1" }}>
                  <button className="btn">Save profile</button>
                </div>
              </form>
              <h3 className="serif" style={{ fontWeight: 400 }}>
                Delivery addresses
              </h3>
              <p className="muted" style={{ fontSize: 12 }}>
                Manage your saved delivery addresses at checkout. Address book
                API connection pending.
              </p>
              <Link href="/checkout" className="btn btn-light">
                Manage addresses
              </Link>
            </div>
          )}

          {(active.includes("order") || r === "admin") && (
            <div className="panel" style={{ marginTop: 18 }}>
              <span className="eyebrow">Order operations</span>
              <h2 className="serif" style={{ fontWeight: 400 }}>
                Order status management
              </h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>Seller</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portalOrders.map((o) => (
                      <tr key={o.id}>
                        <td>{o.id}</td>
                        <td>{o.customer}</td>
                        <td>{o.seller}</td>
                        <td>₹{o.total.toLocaleString("en-IN")}</td>
                        <td>
                          <span className="pill">{o.status}</span>
                        </td>
                        <td>
                          <select
                            className="field"
                            aria-label={`Update ${o.id} status`}
                            value={o.status}
                            onChange={(e) => {
                              const nextStatus = e.target.value as OrderStatus;
                              setPortalOrders(
                                portalOrders.map((x) =>
                                  x.id === o.id
                                    ? { ...x, status: nextStatus }
                                    : x,
                                ),
                              );
                              setNotice(`${o.id} updated to ${nextStatus}`);
                            }}
                          >
                            {[
                              "Pending",
                              "Confirmed",
                              "Processing",
                              "Packed",
                              "Shipped",
                              "Out for Delivery",
                              "Delivered",
                              "Cancelled",
                            ].map((x) => (
                              <option key={x} value={x}>
                                {x}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="muted" style={{ fontSize: 10 }}>
                Status changes are local demo interactions; the backend will
                validate transitions and permissions.
              </p>
            </div>
          )}

          <div className="panel" style={{ marginTop: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div>
                <span className="eyebrow">Latest activity</span>
                <h2
                  className="serif"
                  style={{ fontWeight: 400, margin: "8px 0" }}
                >
                  {r === "customer"
                    ? "Recent orders"
                    : r === "reseller"
                      ? "Your shared products"
                      : "Marketplace records"}
                </h2>
              </div>
              {r !== "customer" && (
                <input
                  className="field"
                  placeholder="Search records"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              )}
            </div>

            {r === "customer" ? (
              customerOrders.length ? (
                <div className="table-wrap" style={{ marginTop: 15 }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customerOrders.map((o) => (
                        <tr key={o.id}>
                          <td>{o.id}</td>
                          <td>{o.date || "Recent"}</td>
                          <td>₹{o.total.toLocaleString("en-IN")}</td>
                          <td>
                            <span className="pill">{o.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty" style={{ marginTop: 15 }}>
                  No orders yet. Place a demo order from checkout to see it
                  here.
                </div>
              )
            ) : (
              <div className="table-wrap" style={{ marginTop: 15 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows
                      .filter((p) =>
                        p.name.toLowerCase().includes(search.toLowerCase()),
                      )
                      .map((p) => (
                        <tr key={p.id}>
                          <td>{p.id}</td>
                          <td>{p.name}</td>
                          <td>
                            {
                              categories.find((c) => c.slug === p.category)
                                ?.name
                            }
                          </td>
                          <td>₹{p.price.toLocaleString("en-IN")}</td>
                          <td>
                            <span className="pill">
                              {p.stock ? "Active" : "Out of stock"}
                            </span>
                          </td>
                          <td>
                            <Link
                              href={`/product/${p.slug}`}
                              style={{ textDecoration: "underline" }}
                            >
                              View
                            </Link>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {notice && (
            <p role="status" className="toast" onClick={() => setNotice("")}>
              {notice} ×
            </p>
          )}
        </main>
      </div>
      <Footer />
    </>
  );
}

const TRACK_FLOW = [
  { key: "PENDING", label: "Pending" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "PROCESSING", label: "Processing" },
  { key: "PACKED", label: "Packed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { key: "DELIVERED", label: "Delivered" },
] as const;

type OrderActionOverride = {
  status?: string;
  reason?: string;
};

function formatStatusLabel(status: string) {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function OrderTrackCard({
  order,
  override,
  onCancel,
  onReturn,
}: {
  order: Order & { paymentMethod?: string; paymentId?: string };
  override?: OrderActionOverride;
  onCancel: (id: string) => void;
  onReturn: (id: string, reason: string) => void;
}) {
  const [returnOpen, setReturnOpen] = useState(false);
  const [reason, setReason] = useState("Size or fit issue");

  const rawStatus = String(override?.status || order.status)
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_");
  const effectiveStatus =
    rawStatus === "PLACED"
      ? "PENDING"
      : rawStatus === "COMPLETED"
        ? "DELIVERED"
        : rawStatus;

  const stepIndex = TRACK_FLOW.findIndex((s) => s.key === effectiveStatus);
  const canCancel =
    effectiveStatus === "PENDING" ||
    effectiveStatus === "CONFIRMED" ||
    effectiveStatus === "PROCESSING";
  const canReturn = effectiveStatus === "DELIVERED";

  return (
    <article className="order-card">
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
          <span className="eyebrow">Order #{order.id}</span>
          <div style={{ fontSize: 15, fontWeight: 500, marginTop: 4 }}>
            ₹{order.total.toLocaleString("en-IN")} · {order.date}
          </div>
          {order.paymentId && (
            <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>
              {order.paymentMethod || "Online"} · Ref: {order.paymentId}
            </div>
          )}
        </div>
        <span
          className="pill"
          style={{
            background:
              effectiveStatus === "CANCELLED"
                ? "#F6E4E4"
                : effectiveStatus === "DELIVERED"
                  ? "#E3F2E8"
                  : effectiveStatus === "RETURN_REQUESTED"
                    ? "#F4ECDD"
                    : undefined,
            color:
              effectiveStatus === "CANCELLED"
                ? "#8E262E"
                : effectiveStatus === "DELIVERED"
                  ? "#2A6B41"
                  : effectiveStatus === "RETURN_REQUESTED"
                    ? "#7A5B32"
                    : undefined,
          }}
        >
          {formatStatusLabel(effectiveStatus)}
        </span>
      </div>

      {effectiveStatus === "CANCELLED" ? (
        <p style={{ fontSize: 12, color: "#8E262E", margin: "14px 0 6px" }}>
          This order was cancelled. Any prepaid amount is refunded to the
          original payment method within 3–5 business days.
        </p>
      ) : effectiveStatus === "RETURN_REQUESTED" ? (
        <p style={{ fontSize: 12, color: "#7A5B32", margin: "14px 0 6px" }}>
          Return requested ({override?.reason || "Customer request"}). Pickup
          will be scheduled within 48 hours.
        </p>
      ) : (
        <div
          className="track-steps"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(105px, 1fr))",
            gap: 6,
            marginTop: 16,
          }}
        >
          {TRACK_FLOW.map((step, idx) => (
            <div
              key={step.key}
              className={`track-step ${idx <= stepIndex ? "done" : ""}`}
              style={{ fontSize: 10, padding: "8px 6px", textAlign: "center" }}
            >
              {idx <= stepIndex ? "✓ " : ""}
              {step.label}
            </div>
          ))}
        </div>
      )}

      <div
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          flexWrap: "wrap",
          marginTop: 14,
        }}
      >
        {canCancel && (
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: "8px 14px", fontSize: 10 }}
            onClick={() => onCancel(order.id)}
          >
            Cancel order
          </button>
        )}
        {canReturn && !returnOpen && (
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: "8px 14px", fontSize: 10 }}
            onClick={() => setReturnOpen(true)}
          >
            Request return
          </button>
        )}
      </div>

      {returnOpen && (
        <div
          style={{
            marginTop: 14,
            padding: 14,
            border: "1px solid var(--line)",
            background: "#FAF8F5",
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <select
            className="field"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            aria-label="Return reason"
          >
            <option>Size or fit issue</option>
            <option>Damaged or defective item</option>
            <option>Different from description</option>
            <option>No longer needed</option>
          </select>
          <button
            type="button"
            className="btn"
            style={{ padding: "9px 14px", fontSize: 10 }}
            onClick={() => {
              onReturn(order.id, reason);
              setReturnOpen(false);
            }}
          >
            Confirm return
          </button>
          <button
            type="button"
            onClick={() => setReturnOpen(false)}
            style={{
              border: 0,
              background: "transparent",
              fontSize: 11,
              textDecoration: "underline",
              color: "var(--muted)",
            }}
          >
            Dismiss
          </button>
        </div>
      )}
    </article>
  );
}

export function OrdersPage() {
  const [list, setList] =
    useState<(Order & { paymentMethod?: string; paymentId?: string })[]>(
      initialOrders,
    );
  const [overrides, setOverrides] = useState<
    Record<string, OrderActionOverride>
  >({});
  const [filter, setFilter] = useState<
    "ALL" | "ACTIVE" | "DELIVERED" | "CANCELLED"
  >("ALL");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("drapexis-orders") || "[]");
      if (saved.length) setList([...saved, ...initialOrders]);
      const savedOverrides = JSON.parse(
        localStorage.getItem("drapexis-order-overrides") || "{}",
      );
      setOverrides(savedOverrides);
    } catch {
      setList(initialOrders);
    }
  }, []);

  const persistOverride = (id: string, next: OrderActionOverride) => {
    setOverrides((prev) => {
      const updated = { ...prev, [id]: next };
      localStorage.setItem("drapexis-order-overrides", JSON.stringify(updated));
      return updated;
    });
  };

  const filtered = list.filter((o) => {
    const st = String(overrides[o.id]?.status || o.status)
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "_");
    if (filter === "DELIVERED") return st === "DELIVERED" || st === "COMPLETED";
    if (filter === "CANCELLED") return st === "CANCELLED";
    if (filter === "ACTIVE")
      return st !== "DELIVERED" && st !== "COMPLETED" && st !== "CANCELLED";
    return true;
  });

  return (
    <>
      <Header />
      <main className="wrap" style={{ padding: "36px 0 64px" }}>
        <span className="eyebrow">Your Drapexis orders</span>
        <h1
          className="serif"
          style={{ fontSize: 42, fontWeight: 400, margin: "8px 0 18px" }}
        >
          Order tracking &amp; history
        </h1>

        <div
          style={{
            display: "flex",
            gap: 8,
            marginBottom: 22,
            flexWrap: "wrap",
          }}
        >
          {(["ALL", "ACTIVE", "DELIVERED", "CANCELLED"] as const).map((f) => (
            <button
              key={f}
              type="button"
              className={filter === f ? "btn" : "btn btn-outline"}
              style={{ padding: "7px 14px", fontSize: 10 }}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {filtered.length ? (
          filtered.map((o) => (
            <OrderTrackCard
              key={o.id}
              order={o}
              override={overrides[o.id]}
              onCancel={(id) => persistOverride(id, { status: "CANCELLED" })}
              onReturn={(id, reason) =>
                persistOverride(id, { status: "RETURN_REQUESTED", reason })
              }
            />
          ))
        ) : (
          <div className="empty">No orders in this view.</div>
        )}
      </main>
      <Footer />
    </>
  );
}
