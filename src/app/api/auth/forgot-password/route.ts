import { NextResponse } from "next/server";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { sendPasswordResetNoticeEmail } from "@/lib/mail";

function getAdminAuth() {
  if (!getApps().length) {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
    if (
      process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      privateKey
    ) {
      initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey,
        }),
      });
    } else {
      initializeApp();
    }
  }
  return getAuth();
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const cleanEmail = (body.email || "").trim().toLowerCase();

    if (!cleanEmail) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const origin = new URL(req.url).origin;
    const adminAuth = getAdminAuth();
    const resetLink = await adminAuth.generatePasswordResetLink(cleanEmail);

    await sendPasswordResetNoticeEmail({
      to: cleanEmail,
      resetLink,
      resetBy: "Self-Service Password Recovery",
      appUrl: origin,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    // Return success even when user-not-found to avoid leaking registered emails
    if (err?.code === "auth/user-not-found") {
      return NextResponse.json({ success: true });
    }
    if (err?.code === "auth/invalid-email") {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { error: "Failed to dispatch reset email. Please try again." },
      { status: 500 }
    );
  }
}