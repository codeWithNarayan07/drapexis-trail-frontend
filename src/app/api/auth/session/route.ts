import { NextResponse } from "next/server";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  type AppRole,
} from "@/lib/auth-token";

const VALID_ROLES: AppRole[] = ["ADMIN", "SELLER", "RESELLER", "CUSTOMER"];

export async function POST(req: Request) {
  try {
    const { role, email } = await req.json();
    const upperRole = String(role || "").toUpperCase() as AppRole;

    if (!VALID_ROLES.includes(upperRole)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const token = await createSessionToken({
      role: upperRole,
      email: String(email || `${upperRole.toLowerCase()}@drapexis.com`),
    });

    const res = NextResponse.json({ ok: true, role: upperRole });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
