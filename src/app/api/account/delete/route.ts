import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const email = (body.email || "").trim().toLowerCase();
    const uid = (body.uid || "").trim();

    if (!email && !uid) {
      return NextResponse.json(
        { error: "Account email or user ID is required." },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    // 1. Find all projects belonging to this user
    const ownerFilter = uid
      ? { $or: [{ ownerEmail: email }, { email }, { ownerId: uid }, { userId: uid }] }
      : { $or: [{ ownerEmail: email }, { email }] };

    const userProjects = await db
      .collection("projects")
      .find(ownerFilter)
      .toArray();

    const projectIds = userProjects
      .map((p) => p.projectId || p.slug || p._id?.toString())
      .filter(Boolean);

    // 2. Delete all tickets / bug reports tied to those projects
    if (projectIds.length > 0) {
      await db
        .collection("tickets")
        .deleteMany({ projectId: { $in: projectIds } });
      await db
        .collection("reports")
        .deleteMany({ projectId: { $in: projectIds } });
    }

    // 3. Delete user's projects, company workspace, and user profile record
    await db.collection("projects").deleteMany(ownerFilter);
    await db.collection("companies").deleteMany(ownerFilter);
    await db.collection("users").deleteMany(
      uid
        ? { $or: [{ email }, { uid }, { firebaseUid: uid }] }
        : { email }
    );

    return NextResponse.json({
      success: true,
      deletedProjects: projectIds.length,
    });
  } catch (error: any) {
    console.error("Account deletion error:", error);
    return NextResponse.json(
      { error: "Failed to delete account data. Please try again." },
      { status: 500 }
    );
  }
}