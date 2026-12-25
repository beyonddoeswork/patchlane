import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { connectToDatabase } from "@/lib/mongodb";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { requireAdmin } from "@/lib/adminAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rate = await checkRateLimit({
      key: `contact:${ip}`,
      limit: 5,
      windowMs: 15 * 60 * 1000, // 5 requests per 15 minutes
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many messages sent. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();

    const name = (body.name || "").trim();
    const email = (body.email || "").trim();
    const topic = (body.topic || "General Inquiry").trim();
    const message = (body.message || "").trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();
    const contactCollection = db.collection("contact_messages");

    const doc = {
      name,
      email,
      topic,
      message,
      status: "unread",
      createdAt: new Date().toISOString(),
    };

    const result = await contactCollection.insertOne(doc);

    return NextResponse.json({
      success: true,
      id: result.insertedId.toString(),
    });
  } catch (error: any) {
    console.error("Contact form submission error:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again later." },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 20));
    const filter = searchParams.get("filter") === "unread" ? "unread" : "all";
    const skip = (page - 1) * limit;

    const { db } = await connectToDatabase();
    const collection = db.collection("contact_messages");
    const query = filter === "unread" ? { status: "unread" } : {};

    const [messages, total, totalAll, totalUnread] = await Promise.all([
      collection.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments(query),
      collection.countDocuments({}),
      collection.countDocuments({ status: "unread" }),
    ]);

    const formatted = messages.map((m) => ({
      id: m._id.toString(),
      name: m.name,
      email: m.email,
      topic: m.topic || "General Inquiry",
      message: m.message,
      status: m.status || "unread",
      createdAt: m.createdAt,
    }));

    return NextResponse.json({
      messages: formatted,
      counts: {
        all: totalAll,
        unread: totalUnread,
      },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error: any) {
    console.error("Failed to fetch contact messages:", error);
    return NextResponse.json(
      { error: "Failed to load contact messages." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const { id, status } = await req.json();
    if (!id || !ObjectId.isValid(id) || !["read", "unread"].includes(status)) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const { db } = await connectToDatabase();
    await db
      .collection("contact_messages")
      .updateOne({ _id: new ObjectId(id) }, { $set: { status } });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Failed to update message status:", error);
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(req.url);
    const singleId = searchParams.get("id");

    let targetIds: string[] = [];

    if (singleId) {
      targetIds = [singleId];
    } else {
      const body = await req.json().catch(() => null);
      if (Array.isArray(body?.ids)) {
        targetIds = body.ids;
      }
    }

    const validObjectIds = targetIds
      .filter((id) => typeof id === "string" && ObjectId.isValid(id))
      .map((id) => new ObjectId(id));

    if (validObjectIds.length === 0) {
      return NextResponse.json({ error: "No valid message IDs provided." }, { status: 400 });
    }

    const { db } = await connectToDatabase();
    const result = await db
      .collection("contact_messages")
      .deleteMany({ _id: { $in: validObjectIds } });

    return NextResponse.json({
      success: true,
      deletedCount: result.deletedCount,
    });
  } catch (error: any) {
    console.error("Failed to delete contact message(s):", error);
    return NextResponse.json({ error: "Delete failed." }, { status: 500 });
  }
}