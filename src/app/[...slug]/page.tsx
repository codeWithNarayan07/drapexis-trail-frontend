import {AccountPage,CatalogPage,CartPage,PortalPage,ProductPage,WishlistPage} from "@/components/storefront";
type Props={params:Promise<{slug:string[]}>;searchParams:Promise<{q?:string}>};
export default async function RoutePage({params,searchParams}:Props){const {slug}=await params;const query=await searchParams;const [first,second,third]=slug;
 if(first==="category")return <CatalogPage slug={second||"mens"}/>;
 if(first==="product")return <ProductPage slug={second||""}/>;
 if(first==="search")return <CatalogPage slug="" searchTerm={query.q||""}/>;
 if(first==="account")return <AccountPage mode={second||"login"}/>;
 if(first==="portal")return <PortalPage role={second||"customer"} section={third||"overview"}/>;
 if(first==="cart")return <CartPage/>;
 if(first==="checkout")return <CartPage mode="checkout"/>;
 if(first==="orders")return <CartPage mode="orders"/>;
 if(first==="wishlist")return <WishlistPage/>;
 return <CatalogPage slug="mens"/>;
}
