import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import nodemailer from "nodemailer";
import { connectToDatabase } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
}

export async function GET() {
  try {
    const { db } = await connectToDatabase();
    const applications = await db
      .collection("job_applications")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      applications: applications.map((a) => ({
        ...a,
        _id: a._id.toString(),
      })),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch applications" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      jobId,
      jobTitle,
      fullName,
      email,
      phone,
      country,
      portfolioUrl,
      linkedinUrl,
      coverNote,
      resumeUrl,
      resumeFileName,
      resumeBase64,
    } = body;

    if (!jobTitle?.trim() || !fullName?.trim() || !email?.trim() || !country?.trim()) {
      return NextResponse.json(
        { error: "Full name, email, country, and role are required." },
        { status: 400 }
      );
    }

    if (!resumeBase64 && !resumeUrl?.trim()) {
      return NextResponse.json(
        { error: "Please upload your Resume/CV or provide a resume link." },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();
    const record = {
      jobId: jobId || "",
      jobTitle: jobTitle.trim(),
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || "",
      country: country.trim(),
      portfolioUrl: portfolioUrl?.trim() || "",
      linkedinUrl: linkedinUrl?.trim() || "",
      coverNote: coverNote?.trim() || "",
      resumeUrl: resumeUrl?.trim() || "",
      resumeFileName: resumeFileName || "",
      resumeBase64: resumeBase64 || "",
      status: "applied",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("job_applications").insertOne(record);

    return NextResponse.json({
      success: true,
      id: result.insertedId.toString(),
      message: "Application submitted successfully.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to submit application" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, status, sendEmail, customNote } = body;

    const allowed = ["applied", "reviewing", "interview", "hired", "rejected"];
    if (!id || !allowed.includes(status)) {
      return NextResponse.json(
        { error: "Valid application id and status are required." },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();
    const appDoc = await db
      .collection("job_applications")
      .findOne({ _id: new ObjectId(id) });

    if (!appDoc) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    await db.collection("job_applications").updateOne(
      { _id: new ObjectId(id) },
      { $set: { status, updatedAt: new Date() } }
    );

    let emailSent = false;
    if (sendEmail) {
      const transporter = getTransporter();
      if (transporter) {
        const subjectMap: Record<string, string> = {
          reviewing: `Application Received — ${appDoc.jobTitle} at TrussQA`,
          interview: `Interview Invitation — ${appDoc.jobTitle} at TrussQA`,
          hired: `Welcome to TrussQA! Offer for ${appDoc.jobTitle}`,
          rejected: `Update on your application for ${appDoc.jobTitle} — TrussQA`,
        };

        const bodyMap: Record<string, string> = {
          reviewing: `Hi ${appDoc.fullName},\n\nOur team is currently reviewing your application for the ${appDoc.jobTitle} role.`,
          interview: `Hi ${appDoc.fullName},\n\nGreat news! We would love to move you forward to the interview round for the ${appDoc.jobTitle} position.`,
          hired: `Hi ${appDoc.fullName},\n\nCongratulations! We are excited to extend an offer to join TrussQA as ${appDoc.jobTitle}.`,
          rejected: `Hi ${appDoc.fullName},\n\nThank you for taking the time to apply for ${appDoc.jobTitle} at TrussQA. After careful review, we will not be moving forward with your application at this time.`,
        };

        const textBody = `${bodyMap[status] || ""}${
          customNote?.trim() ? `\n\n${customNote.trim()}` : ""
        }\n\nBest regards,\nTrussQA Hiring Team`;

        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: appDoc.email,
          subject: subjectMap[status] || `Application Update — ${appDoc.jobTitle}`,
          text: textBody,
        });
        emailSent = true;
      }
    }

    return NextResponse.json({ success: true, status, emailSent });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update application" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Application id is required." }, { status: 400 });
    }
    const { db } = await connectToDatabase();
    await db.collection("job_applications").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete application" },
      { status: 500 }
    );
  }
}