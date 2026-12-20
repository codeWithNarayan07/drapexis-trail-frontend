"use client";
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
} from "@/components/motion-primitives";
import { AnimatePresence, motion } from "framer-motion";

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
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref) localStorage.setItem("drapexis-reseller-ref", ref);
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
        <button
          onClick={add}
          disabled={!product.stock}
          className="btn"
          style={{
            position: "absolute",
            bottom: 10,
            left: 10,
            right: 10,
            padding: 11,
            fontSize: 9,
            opacity: product.stock ? 1 : 0.5,
          }}
        >
          {product.stock ? "Add to bag" : "Sold out"}
        </button>
      </div>
      <div className="product-info">
        <div
          style={{ display: "flex", justifyContent: "space-between", gap: 8 }}
        >
          <h3>
            <Link href={`/product/${product.slug}`}>{product.name}</Link>
          </h3>
          <span style={{ fontSize: 11 }}>★ {product.rating}</span>
        </div>
        <div className="price">
          ₹{product.price.toLocaleString("en-IN")}
          <span className="old-price">
            ₹{product.originalPrice.toLocaleString("en-IN")}
          </span>
        </div>
        <div className="muted" style={{ fontSize: 10, marginTop: 6 }}>
          {product.colors.join(" · ")} ·{" "}
          {product.stock ? "In stock" : "Out of stock"}
        </div>
      </div>
    </article>
  );
}

export function HomePage() {
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const [atelierIdx, setAtelierIdx] = useState(0);
  const [atelierFinish, setAtelierFinish] = useState("Onyx");
  const activeAtelier = ATELIER_ITEMS[atelierIdx];

  return (
    <>
      <Header />
      <main>
        {/* Dark Luxury Interactive 3D Hero */}
        <section className="hero">
          <div className="wrap">
            <div className="hero-copy">
              <span className="eyebrow" style={{ color: "#C8A97E" }}>
                Explore! What you need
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
                  Explore ↗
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
                <span className="muted" style={{ fontSize: 12 }}></span>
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

        {/* Featured Products */}
        <section className="section" style={{ background: "#F2EFE9" }}>
          <div className="wrap">
            <Reveal>
              <div className="section-head">
                <div>
                  <span className="eyebrow">A considered selection</span>
                  <h2>Pieces to keep close.</h2>
                </div>
                <Link href="/search" className="eyebrow">
                  Shop all ↗
                </Link>
              </div>
            </Reveal>
            <StaggerGrid className="grid-products">
              {featured.map((p) => (
                <StaggerItem key={p.id}>
                  <ProductCard product={p} />
                </StaggerItem>
              ))}
            </StaggerGrid>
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

        {/* Editorial Banners */}
        <section className="section">
          <Reveal>
            <div
              className="wrap"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
                gap: 18,
              }}
            >
              <div
                className="banner"
                style={{
                  backgroundImage:
                    "linear-gradient(to top, rgba(11,11,12,.76), rgba(11,11,12,.22)), url(https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1000)",
                }}
              >
                <div>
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
                </div>
              </div>
              <div
                className="banner"
                style={{
                  backgroundImage:
                    "linear-gradient(to top, rgba(11,11,12,.78), rgba(11,11,12,.28)), url(https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1000)",
                }}
              >
                <div>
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
                </div>
              </div>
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

  const list = useMemo(
    () =>
      products
        .filter(
          (p) =>
            (!cat || p.category === slug) &&
            p.name.toLowerCase().includes(term.toLowerCase()) &&
            p.price <= Number(max),
        )
        .sort((a, b) =>
          sort === "low"
            ? a.price - b.price
            : sort === "high"
              ? b.price - a.price
              : b.rating - a.rating,
        ),
    [slug, cat, term, max, sort],
  );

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
        {cat && (
          <div
            className="banner"
            style={{
              backgroundImage: `linear-gradient(to top, rgba(11,11,12,.72), rgba(11,11,12,.2)), url(${cat.banner})`,
              minHeight: 270,
              marginBottom: 24,
            }}
          >
            <div>
              <span className="eyebrow" style={{ color: "#DFC094" }}>
                The Drapexis collection
              </span>
              <h2
                className="serif"
                style={{ fontSize: 40, fontWeight: 400, margin: "8px 0" }}
              >
                {cat.name}, reimagined.
              </h2>
            </div>
          </div>
        )}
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
              placeholder="Search products"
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
            No pieces found. Try adjusting your filters.
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

export function ProductPage({ slug }: { slug: string }) {
  const p = products.find((x) => x.slug === slug) || products[0];
  const [size, setSize] = useState(p.sizes[0]);
  const [color, setColor] = useState(p.colors[0]);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [viewMode, setViewMode] = useState<"photo" | "3d">("photo");
  const [notice, setNotice] = useState("");

  const hasMultipleSizes = !(p.sizes.length === 1 && p.sizes[0] === "One Size");
  const isApparel = APPAREL_CATS.has(p.category);
  const showSizeGuide = SIZED_CATS.has(p.category) && hasMultipleSizes;

  const add = () => {
    const cart: CartItem[] = JSON.parse(
      localStorage.getItem("drapexis-cart") || "[]",
    );
    const old = cart.find(
      (x) => x.productId === p.id && x.size === size && x.color === color,
    );
    if (old) old.quantity += qty;
    else
      cart.push({
        productId: p.id,
        quantity: qty,
        size,
        color,
        resellerRef: localStorage.getItem("drapexis-reseller-ref") || undefined,
      });
    localStorage.setItem("drapexis-cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("storage"));
    setNotice("Added to your bag");
  };

  return (
    <>
      <Header />
      <main className="wrap" style={{ paddingTop: 35 }}>
        <div className="eyebrow">
          Home / {categories.find((c) => c.slug === p.category)?.name} /{" "}
          {p.name}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(290px,1fr))",
            gap: 50,
            marginTop: 25,
          }}
        >
          <div>
            <div
              className="view-toggle"
              role="tablist"
              aria-label="Product media view"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "photo"}
                className={viewMode === "photo" ? "active" : ""}
                onClick={() => setViewMode("photo")}
              >
                Editorial Photo
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "3d"}
                className={viewMode === "3d" ? "active" : ""}
                onClick={() => setViewMode("3d")}
              >
                360° 3D Studio ✦
              </button>
            </div>

            {viewMode === "3d" ? (
              <div className="viewer-3d-box">
                <Product3DViewer
                  category={p.category}
                  colorName={color}
                  label={`${p.name} · ${color}`}
                />
              </div>
            ) : (
              <button
                onClick={() => setZoom(!zoom)}
                aria-label="Toggle image zoom"
                style={{
                  border: 0,
                  padding: 0,
                  background: "transparent",
                  width: "100%",
                  cursor: "zoom-in",
                  overflow: "hidden",
                }}
              >
                <img
                  src={p.image}
                  alt={p.name}
                  style={{
                    width: "100%",
                    maxHeight: 620,
                    objectFit: "cover",
                    transform: zoom ? "scale(1.12)" : "scale(1)",
                    transition: "transform .35s",
                  }}
                />
              </button>
            )}
            <p className="muted" style={{ fontSize: 10, marginTop: 8 }}>
              {viewMode === "3d"
                ? "Drag to orbit 360° · Switch variant swatches to preview finishes live"
                : `Select image to ${zoom ? "reset" : "zoom"} · Switch to 360° 3D Studio above`}
            </p>
          </div>
          <div style={{ paddingTop: 20 }}>
            <span className="pill">{p.badge || "Drapexis selection"}</span>
            <h1
              className="serif"
              style={{
                fontSize: 46,
                fontWeight: 400,
                lineHeight: 1.08,
                margin: "18px 0",
              }}
            >
              {p.name}
            </h1>
            <div className="price" style={{ fontSize: 18 }}>
              ₹{p.price.toLocaleString("en-IN")}
              <span className="old-price">
                ₹{p.originalPrice.toLocaleString("en-IN")}
              </span>
            </div>
            <p style={{ fontSize: 12, marginTop: 12 }}>
              ★ {p.rating} <span className="muted">({p.reviews} reviews)</span>
            </p>
            <p
              style={{
                fontSize: 13,
                lineHeight: 1.9,
                color: "#646a62",
                margin: "25px 0",
              }}
            >
              {p.description}
            </p>
            <div className="field-label">Variant · {color}</div>
            <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
              {p.colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  aria-pressed={color === c}
                  style={{
                    padding: "9px 13px",
                    border: `1px solid ${color === c ? "#1C1714" : "#E5DFD7"}`,
                    background: color === c ? "#EFECE6" : "white",
                    fontSize: 11,
                    cursor: "pointer",
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
            {hasMultipleSizes && (
              <>
                <div className="field-label">Select size</div>
                <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
                  {p.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      aria-pressed={size === s}
                      style={{
                        padding: "10px 14px",
                        border: `1px solid ${size === s ? "#1C1714" : "#E5DFD7"}`,
                        background: size === s ? "#1C1714" : "white",
                        color: size === s ? "#FAF8F5" : "#1C1714",
                        fontSize: 11,
                        cursor: "pointer",
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}
            <div className="field-label">Quantity</div>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <button
                className="field"
                onClick={() => setQty(Math.max(1, qty - 1))}
              >
                −
              </button>
              <span>{qty}</span>
              <button
                className="field"
                onClick={() =>
                  setQty(Math.min(Math.max(1, p.stock), 5, qty + 1))
                }
              >
                +
              </button>
              <span className="muted" style={{ fontSize: 11 }}>
                {p.stock ? `${p.stock} in stock` : "Currently unavailable"}
              </span>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 25 }}>
              <button className="btn" onClick={add} disabled={!p.stock}>
                Add to bag
              </button>
              <Link className="btn btn-light" href="/cart">
                View bag
              </Link>
            </div>
            {notice && (
              <p role="status" style={{ fontSize: 12, color: "#6E583D" }}>
                {notice}
              </p>
            )}
            <div
              style={{
                borderTop: "1px solid var(--line)",
                marginTop: 30,
                paddingTop: 20,
              }}
            >
              <h3 className="serif" style={{ fontWeight: 400 }}>
                {isApparel ? "Details & care" : "Specifications"}
              </h3>
              {Object.entries(p.specs).map(([k, v]) => (
                <div
                  key={k}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "10px 0",
                    borderBottom: "1px solid var(--line)",
                    fontSize: 12,
                  }}
                >
                  <span className="muted">{k}</span>
                  <span>{v}</span>
                </div>
              ))}
              {showSizeGuide && (
                <details style={{ marginTop: 18, fontSize: 12 }}>
                  <summary style={{ cursor: "pointer", padding: "10px 0" }}>
                    Size guide
                  </summary>
                  <p className="muted">
                    {p.category === "footwear-accessories"
                      ? "Standard UK footwear sizing. If between sizes, size up for comfort."
                      : "Choose your usual size for a regular fit. If between sizes, we recommend sizing up. Size guide: S (chest 36 in), M (38 in), L (40 in), XL (42 in)."}
                  </p>
                </details>
              )}
              <p className="muted" style={{ fontSize: 11, marginTop: 20 }}>
                Sold by {p.seller} · Free delivery over ₹2,499 · Easy returns
                within 7 days
              </p>
            </div>
          </div>
        </div>
        <section className="section">
          <div className="section-head">
            <div>
              <span className="eyebrow">Complete the edit</span>
              <h2>Consider these, too.</h2>
            </div>
          </div>
          <div className="grid-products">
            {products
              .filter((x) => x.category === p.category && x.id !== p.id)
              .slice(0, 4)
              .map((x) => (
                <ProductCard key={x.id} product={x} />
              ))}
          </div>
        </section>
      </main>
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
                  onSubmit={(e) => {
                    e.preventDefault();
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

export function CartPage({ mode = "cart" }: { mode?: string }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ordersList, setOrdersList] = useState<
    { id: string; total: number; status: string; date?: string }[]
  >([]);
  const [coupon, setCoupon] = useState("");
  const [address, setAddress] = useState("home");
  const [placedOrderId, setPlacedOrderId] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setItems(JSON.parse(localStorage.getItem("drapexis-cart") || "[]"));
    setOrdersList(JSON.parse(localStorage.getItem("drapexis-orders") || "[]"));
  }, []);

  const detailed = items
    .map((i) => ({ ...i, p: products.find((p) => p.id === i.productId) }))
    .filter((x) => x.p);
  const subtotal = detailed.reduce(
    (s, x) => s + (x.p?.price || 0) * x.quantity,
    0,
  );
  const shipping = subtotal > 2499 || subtotal === 0 ? 0 : 99;
  const discount =
    coupon.trim().toUpperCase() === "WELCOME10"
      ? Math.round(subtotal * 0.1)
      : 0;
  const total = subtotal + shipping - discount;

  const update = (next: CartItem[]) => {
    setItems(next);
    localStorage.setItem("drapexis-cart", JSON.stringify(next));
    window.dispatchEvent(new Event("storage"));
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
                  <p className="muted" style={{ fontSize: 11 }}>
                    {o.date || "Recent"} · Tracking:{" "}
                    {o.status === "Delivered" ? "Delivered" : "In progress"}
                  </p>
                  <button
                    onClick={() => {
                      const next = ordersList.map((x) =>
                        x.id === o.id ? { ...x, status: "Cancelled" } : x,
                      );
                      setOrdersList(next);
                      localStorage.setItem(
                        "drapexis-orders",
                        JSON.stringify(next),
                      );
                    }}
                    disabled={
                      o.status === "Delivered" || o.status === "Cancelled"
                    }
                    style={{
                      fontSize: 11,
                      border: 0,
                      background: "transparent",
                      textDecoration: "underline",
                      marginRight: 16,
                      cursor: "pointer",
                    }}
                  >
                    Request cancellation
                  </button>
                  <button
                    onClick={() =>
                      alert(
                        "Return request saved in demo mode. Backend eligibility validation is pending.",
                      )
                    }
                    disabled={o.status !== "Delivered"}
                    style={{
                      fontSize: 11,
                      border: 0,
                      background: "transparent",
                      textDecoration: "underline",
                      cursor: "pointer",
                    }}
                  >
                    Request return
                  </button>
                </div>
              ))
            ) : (
              <div className="empty">Your order history will appear here.</div>
            )}
          </div>
        ) : placedOrderId ? (
          <div className="panel" style={{ maxWidth: 620 }} role="status">
            <span className="pill">Order placed · Demo</span>
            <h2 className="serif" style={{ fontSize: 36, fontWeight: 400 }}>
              Thank you. It&apos;s in motion.
            </h2>
            <p className="muted" style={{ fontSize: 13 }}>
              Your demo order reference is <b>{placedOrderId}</b>. Payment has
              not been charged.
            </p>
            <Link className="btn" href="/orders">
              View orders
            </Link>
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
                            {item.color || "Default"}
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
                  <label
                    style={{
                      display: "block",
                      fontSize: 12,
                      padding: "10px 0",
                    }}
                  >
                    <input
                      type="radio"
                      checked={address === "home"}
                      onChange={() => setAddress("home")}
                    />{" "}
                    Home · Demo Customer, Bengaluru, Karnataka 560001
                  </label>
                  <label
                    style={{
                      display: "block",
                      fontSize: 12,
                      padding: "10px 0",
                    }}
                  >
                    <input
                      type="radio"
                      checked={address === "work"}
                      onChange={() => setAddress("work")}
                    />{" "}
                    Work · Demo Office, Bengaluru, Karnataka 560038
                  </label>
                  <p className="muted" style={{ fontSize: 10 }}>
                    Saved addresses are demo placeholders until connected to the
                    customer API.
                  </p>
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
                  className="btn"
                  style={{ padding: 10 }}
                  onClick={() =>
                    setNotice(
                      coupon.trim().toUpperCase() === "WELCOME10"
                        ? "Coupon applied (10% off)"
                        : "Coupon not recognised",
                    )
                  }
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
                <b>Total</b>
                <b>₹{total.toLocaleString("en-IN")}</b>
              </div>
              {mode === "checkout" ? (
                <>
                  <div className="field-label">Payment method</div>
                  <div className="pill">Razorpay sandbox · Test mode</div>
                  <button
                    className="btn"
                    style={{ width: "100%", marginTop: 20 }}
                    disabled={!items.length}
                    onClick={() => {
                      const orderId = `DX-${Date.now().toString().slice(-6)}`;
                      const order = {
                        id: orderId,
                        total,
                        status: "Confirmed",
                        date: new Date().toLocaleDateString("en-IN"),
                        resellerRef:
                          localStorage.getItem("drapexis-reseller-ref") ||
                          undefined,
                      };
                      const old = JSON.parse(
                        localStorage.getItem("drapexis-orders") || "[]",
                      );
                      localStorage.setItem(
                        "drapexis-orders",
                        JSON.stringify([order, ...old]),
                      );
                      localStorage.removeItem("drapexis-cart");
                      window.dispatchEvent(new Event("storage"));
                      setItems([]);
                      setPlacedOrderId(orderId);
                    }}
                  >
                    Pay securely · ₹{total.toLocaleString("en-IN")}
                  </button>
                  <p
                    className="muted"
                    style={{ fontSize: 10, lineHeight: 1.6 }}
                  >
                    Demo only: no real payment is processed. Configure a
                    Razorpay public key and server-created order to enable
                    sandbox checkout.
                  </p>
                </>
              ) : (
                <Link
                  className="btn"
                  style={{
                    width: "100%",
                    marginTop: 20,
                    opacity: items.length ? 1 : 0.4,
                    pointerEvents: items.length ? "auto" : "none",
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
          <Link href="/account/login" style={{ marginTop: 35 }}>
            Sign out ↗
          </Link>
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
