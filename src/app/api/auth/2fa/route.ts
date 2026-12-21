import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import {
  generateTwoFactorSetup,
  verifyTwoFactorCode,
  generateRecoveryCodes,
  hashRecoveryCode,
} from "@/lib/totp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email")?.trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const { db } = await connectToDatabase();
    const record = await db.collection("user_2fa").findOne({ email });

    return NextResponse.json({
      enabled: Boolean(record?.enabled),
      recoveryCodesRemaining: Array.isArray(record?.recoveryCodeHashes)
        ? record.recoveryCodeHashes.length
        : 0,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to check 2FA status" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = body.action as string;
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const { db } = await connectToDatabase();
    const col = db.collection("user_2fa");

    if (action === "setup") {
      const { secret, qrCodeDataUrl } = await generateTwoFactorSetup(email);

      await col.updateOne(
        { email },
        {
          $set: {
            email,
            pendingSecret: secret,
            updatedAt: new Date(),
          },
          $setOnInsert: {
            enabled: false,
            createdAt: new Date(),
          },
        },
        { upsert: true }
      );

      return NextResponse.json({
        qrCodeDataUrl,
        manualKey: secret,
      });
    }

    if (action === "enable") {
      const code = String(body.code || "");
      const record = await col.findOne({ email });

      if (!record?.pendingSecret) {
        return NextResponse.json(
          { error: "No pending 2FA setup found. Please generate a new QR code." },
          { status: 400 }
        );
      }

      const valid = await verifyTwoFactorCode(record.pendingSecret, code);
      if (!valid) {
        return NextResponse.json(
          { error: "Invalid 6-digit code. Check your authenticator app and try again." },
          { status: 400 }
        );
      }

      const recoveryCodes = generateRecoveryCodes(8);
      const recoveryCodeHashes = recoveryCodes.map(hashRecoveryCode);

      await col.updateOne(
        { email },
        {
          $set: {
            enabled: true,
            secret: record.pendingSecret,
            recoveryCodeHashes,
            updatedAt: new Date(),
          },
          $unset: { pendingSecret: "" },
        }
      );

      return NextResponse.json({
        success: true,
        enabled: true,
        recoveryCodes,
      });
    }

    if (action === "verify") {
      const code = String(body.code || "").trim();
      const record = await col.findOne({ email });

      if (!record?.enabled || !record?.secret) {
        return NextResponse.json({ valid: true, skipped: true });
      }

      // 1. Check 6-digit TOTP code
      const isTotpValid = await verifyTwoFactorCode(record.secret, code);
      if (isTotpValid) {
        return NextResponse.json({ valid: true, method: "totp" });
      }

      // 2. Fallback: Check one-time recovery code
      const hashedInput = hashRecoveryCode(code);
      const hashes: string[] = Array.isArray(record.recoveryCodeHashes)
        ? record.recoveryCodeHashes
        : [];

      if (hashes.includes(hashedInput)) {
        await col.updateOne(
          { email },
          { $pull: { recoveryCodeHashes: hashedInput } as any }
        );
        return NextResponse.json({
          valid: true,
          method: "recovery",
          recoveryCodesRemaining: hashes.length - 1,
        });
      }

      return NextResponse.json(
        { valid: false, error: "Invalid 2FA or recovery code." },
        { status: 400 }
      );
    }

    if (action === "disable") {
      const code = String(body.code || "");
      const record = await col.findOne({ email });

      if (!record?.enabled || !record?.secret) {
        return NextResponse.json({ success: true, enabled: false });
      }

      const valid = await verifyTwoFactorCode(record.secret, code);
      if (!valid) {
        return NextResponse.json(
          { error: "Enter a valid 6-digit code to disable 2FA." },
          { status: 400 }
        );
      }

      await col.updateOne(
        { email },
        {
          $set: { enabled: false, updatedAt: new Date() },
          $unset: { secret: "", pendingSecret: "", recoveryCodeHashes: "" },
        }
      );

      return NextResponse.json({ success: true, enabled: false });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "2FA operation failed" },
      { status: 500 }
    );
  }
}   