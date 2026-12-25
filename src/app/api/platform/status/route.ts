import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/adminAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_STATUS = {
  _id: "global_status",
  bannerEnabled: false,
  bannerText: "",
  bannerTone: "info" as "info" | "warning" | "critical",
  readOnlyMode: false,
  updatedAt: null as Date | null,
};

export async function GET() {
  try {
    const { db } = await connectToDatabase();
    const doc = await db.collection("platform_settings").findOne({ _id: "global_status" as any });

    return NextResponse.json({
      bannerEnabled: Boolean(doc?.bannerEnabled),
      bannerText: typeof doc?.bannerText === "string" ? doc.bannerText : "",
      bannerTone: ["info", "warning", "critical"].includes(doc?.bannerTone)
        ? doc?.bannerTone
        : "info",
      readOnlyMode: Boolean(doc?.readOnlyMode),
      updatedAt: doc?.updatedAt || null,
    });
  } catch (error: any) {
    return NextResponse.json(
      { ...DEFAULT_STATUS, error: error.message || "Failed to load platform status" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const bannerEnabled = Boolean(body.bannerEnabled);
    const bannerText =
      typeof body.bannerText === "string" ? body.bannerText.trim().slice(0, 280) : "";
    const bannerTone = ["info", "warning", "critical"].includes(body.bannerTone)
      ? body.bannerTone
      : "info";
    const readOnlyMode = Boolean(body.readOnlyMode);

    const { db } = await connectToDatabase();
    const updated = {
      bannerEnabled,
      bannerText,
      bannerTone,
      readOnlyMode,
      updatedAt: new Date(),
    };

    await db.collection("platform_settings").updateOne(
      { _id: "global_status" as any },
      { $set: updated },
      { upsert: true }
    );

    return NextResponse.json({ success: true, ...updated });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update platform status" },
      { status: 500 }
    );
  }
}