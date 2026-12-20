import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
  type AppRole,
} from "@/lib/auth-token";

const PROTECTED_RULES: { prefix: string; allowed: AppRole[] }[] = [
  { prefix: "/admin", allowed: ["ADMIN"] },
  { prefix: "/portal/admin", allowed: ["ADMIN"] },
  { prefix: "/portal/seller", allowed: ["SELLER", "ADMIN"] },
  { prefix: "/portal/reseller", allowed: ["RESELLER", "ADMIN"] },
  { prefix: "/portal/customer", allowed: ["CUSTOMER", "ADMIN"] },
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public auth & registration pages
  if (
    pathname.startsWith("/account") ||
    pathname.startsWith("/seller/login") ||
    pathname.startsWith("/seller/register") ||
    pathname.startsWith("/reseller/login") ||
    pathname.startsWith("/reseller/register")
  ) {
    return NextResponse.next();
  }

  const rule = PROTECTED_RULES.find((r) => pathname.startsWith(r.prefix));
  if (!rule) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session || !rule.allowed.includes(session.role)) {
    const loginUrl = new URL("/account/login", req.url);
    loginUrl.searchParams.set("unauthorized", "1");
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/portal/admin/:path*",
    "/portal/seller/:path*",
    "/portal/reseller/:path*",
    "/portal/customer/:path*",
  ],
};
