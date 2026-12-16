import { NextResponse } from "next/server";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { connectToDatabase } from "@/lib/mongodb";

function getAdminAuth() {
  if (!getApps().length) {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY
      ?.replace(/^"|"$/g, "")
      .replace(/\\n/g, "\n");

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

    // 3. Delete user's projects, company workspace, and user profile record in MongoDB
    await db.collection("projects").deleteMany(ownerFilter);
    await db.collection("companies").deleteMany(ownerFilter);
    await db.collection("users").deleteMany(
      uid
        ? { $or: [{ email }, { uid }, { firebaseUid: uid }] }
        : { email }
    );

    // 4. Permanently delete the user from Firebase Authentication
    const adminAuth = getAdminAuth();
    let firebaseDeleted = false;

    try {
      if (uid) {
        await adminAuth.deleteUser(uid);
        firebaseDeleted = true;
      } else if (email) {
        const userRecord = await adminAuth.getUserByEmail(email);
        await adminAuth.deleteUser(userRecord.uid);
        firebaseDeleted = true;
      }
    } catch (fbErr: any) {
      if (fbErr?.code === "auth/user-not-found") {
        firebaseDeleted = true;
      } else {
        throw fbErr;
      }
    }

    return NextResponse.json({
      success: true,
      deletedProjects: projectIds.length,
      firebaseDeleted,
    });
  } catch (error: any) {
    console.error("Account deletion error:", error);
    return NextResponse.json(
      { error: "Failed to completely delete account. Please try again." },
      { status: 500 }
    );
  }
}