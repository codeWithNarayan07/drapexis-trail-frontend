import {
  OrdersPage,
  AccountPage,
  CatalogPage,
  CartPage,
  PortalPage,
  ProductPage,
  WishlistPage,
} from "@/components/storefront";
import { SellerPortalGate, SellerRegisterPage } from "@/components/seller-auth";
import {
  ResellerPortalGate,
  ResellerRegisterPage,
} from "@/components/reseller-auth";
import { AdminPortalPage } from "@/components/admin-portal";

type Props = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ q?: string }>;
};

export default async function RoutePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const [first, second, third] = slug;

  if (first === "category") return <CatalogPage slug={second || "mens"} />;
  if (first === "product") return <ProductPage slug={second || ""} />;
  if (first === "search")
    return <CatalogPage slug="" searchTerm={query.q || ""} />;
  if (first === "account") return <AccountPage mode={second || "login"} />;
  if (first === "seller")
    return <SellerRegisterPage mode={second || "register"} />;
  if (first === "portal" && second === "seller")
    return <SellerPortalGate section={third || "overview"} />;
  if (first === "reseller")
    return <ResellerRegisterPage mode={second || "register"} />;
  if (first === "portal" && second === "reseller")
    return <ResellerPortalGate section={third || "overview"} />;
  if (first === "admin")
    return <AdminPortalPage section={second || "dashboard"} />;
  if (first === "portal" && second === "admin")
    return <AdminPortalPage section={third || "dashboard"} />;
  if (first === "portal")
    return (
      <PortalPage role={second || "customer"} section={third || "overview"} />
    );
  if (first === "cart") return <CartPage />;
  if (first === "checkout") return <CartPage mode="checkout" />;
  if (first === "orders") return <OrdersPage />;
  if (first === "wishlist") return <WishlistPage />;
  return <CatalogPage slug="mens" />;
}
