import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebaseAdmin";

export async function requireAdmin(req: Request): Promise<NextResponse | null> {
  try {
    const authHeader = req.headers.get("authorization");
    let token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

    if (!token) {
      const cookieHeader = req.headers.get("cookie") || "";
      const match = cookieHeader.match(/(?:^|;\s*)(?:__session|firebaseToken|token)=([^;]+)/);
      if (match) token = decodeURIComponent(match[1]);
    }

    if (!token) {
      return NextResponse.json({ error: "Unauthorized: Missing auth token." }, { status: 401 });
    }

    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email_verified) {
      return NextResponse.json({ error: "Forbidden: Verified email required." }, { status: 403 });
    }

    const email = (decoded.email || "").toLowerCase().trim();
    const rawAdmins =
      process.env.SUPER_ADMIN_EMAILS || process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAILS || "";

    const allowedAdmins = rawAdmins
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (allowedAdmins.length === 0 || !allowedAdmins.includes(email)) {
      return NextResponse.json({ error: "Forbidden: Super Admin access required." }, { status: 403 });
    }

    return null;
  } catch {
    return NextResponse.json({ error: "Unauthorized: Invalid or expired token." }, { status: 401 });
  }
}