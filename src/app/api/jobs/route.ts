import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/adminAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get("all") === "true";

    const { db } = await connectToDatabase();
    const filter = includeAll ? {} : { status: "open" };

    const jobs = await db
      .collection("jobs")
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      jobs: jobs.map((j) => ({
        ...j,
        _id: j._id.toString(),
      })),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const {
      title,
      department,
      location,
      type,
      salary,
      description,
      applyUrl,
    } = body;

    if (!title?.trim() || !description?.trim()) {
      return NextResponse.json(
        { error: "Job title and description are required." },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();
    const newJob = {
      title: title.trim(),
      department: department?.trim() || "Engineering",
      location: location?.trim() || "Remote (India)",
      type: type?.trim() || "Full-time",
      salary: salary?.trim() || "",
      description: description.trim(),
      applyUrl: applyUrl?.trim() || "",
      status: "open",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("jobs").insertOne(newJob);

    return NextResponse.json({
      success: true,
      job: { ...newJob, _id: result.insertedId.toString() },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create job" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !["open", "closed"].includes(status)) {
      return NextResponse.json(
        { error: "Valid job id and status ('open' | 'closed') are required." },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();
    await db.collection("jobs").updateOne(
      { _id: new ObjectId(id) },
      { $set: { status, updatedAt: new Date() } }
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update job status" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Job id is required." }, { status: 400 });
    }

    const { db } = await connectToDatabase();
    await db.collection("jobs").deleteOne({ _id: new ObjectId(id) });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete job" },
      { status: 500 }
    );
  }
}