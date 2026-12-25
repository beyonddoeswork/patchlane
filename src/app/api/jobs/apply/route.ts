import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { connectToDatabase } from "@/lib/mongodb";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { requireAdmin } from "@/lib/adminAuth";
import { createMailTransporter, escapeHtml } from "@/lib/mail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function buildEmailContent(
  status: string,
  fullName: string,
  jobTitle: string,
  customNote?: string
) {
  const safeFirstName = escapeHtml(fullName.trim().split(" ")[0] || fullName);
  const safeJobTitle = escapeHtml(jobTitle);
  const safeStatus = escapeHtml(status);
  const safeNote = customNote?.trim() ? escapeHtml(customNote.trim()) : "";

  const noteHtml = safeNote
    ? `
      <div style="margin: 24px 0; padding: 16px 18px; background-color: #f8fafc; border-left: 4px solid #4f46e5; border-radius: 6px;">
        <p style="margin: 0 0 6px 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #4f46e5;">Note from our Hiring Team</p>
        <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #334155; white-space: pre-line;">${safeNote}</p>
      </div>
    `
    : "";

  const templates: Record<
    string,
    { subject: string; badge: string; badgeBg: string; badgeColor: string; heading: string; paragraphs: string[] }
  > = {
    applied: {
      subject: `Application Received: ${jobTitle} at TrussQA`,
      badge: "Application Received",
      badgeBg: "#e0e7ff",
      badgeColor: "#3730a3",
      heading: "Thanks for applying to TrussQA!",
      paragraphs: [
        `Hi ${safeFirstName},`,
        `We've received your application for the <strong>${safeJobTitle}</strong> role at TrussQA. Thanks for taking the time to share your profile and work with us.`,
        `Our team reviews every application personally. If your experience is a strong fit for what we need right now, we'll reach out with next steps within a few days.`,
        `In the meantime, feel free to explore what we're building at TrussQA. We appreciate your interest!`,
      ],
    },
    reviewing: {
      subject: `We're reviewing your application — ${jobTitle} at TrussQA`,
      badge: "Under Review",
      badgeBg: "#e0e7ff",
      badgeColor: "#3730a3",
      heading: "Your application is in review",
      paragraphs: [
        `Hi ${safeFirstName},`,
        `Thanks for applying for the <strong>${safeJobTitle}</strong> role at TrussQA. Our team has received your profile and is currently going through your experience and work.`,
        `We keep our hiring process focused and transparent—if your background aligns with what we need right now, we'll reach out with next steps within a few days.`,
      ],
    },
    interview: {
      subject: `Interview Invitation: ${jobTitle} at TrussQA`,
      badge: "Interview Round",
      badgeBg: "#fef3c7",
      badgeColor: "#92400e",
      heading: "We'd love to talk to you!",
      paragraphs: [
        `Hi ${safeFirstName},`,
        `Great news—after reviewing your application for the <strong>${safeJobTitle}</strong> position, we were really impressed by your profile and would love to move you forward to the interview round.`,
        `This will be a relaxed, practical conversation to get to know your work better, walk through how we build at TrussQA, and answer any questions you have about the role.`,
        safeNote
          ? `Here are the details to get started:`
          : `Reply directly to this email with a couple of time slots that work well for you over the next few days, and we'll send over a calendar invite.`,
      ],
    },
    hired: {
      subject: `Welcome to TrussQA — Offer for ${jobTitle}`,
      badge: "Offer Extended",
      badgeBg: "#d1fae5",
      badgeColor: "#065f46",
      heading: "Congratulations, you're in!",
      paragraphs: [
        `Hi ${safeFirstName},`,
        `We're thrilled to let you know that we'd love to welcome you to the TrussQA team as our next <strong>${safeJobTitle}</strong>!`,
        `We really enjoyed our conversations with you and are genuinely excited about what we'll build together. We'll follow up shortly with your formal offer letter, onboarding checklist, and start-date details.`,
        `Feel free to reply to this email if you have any questions in the meantime. Welcome aboard!`,
      ],
    },
    rejected: {
      subject: `Update on your application for ${jobTitle} — TrussQA`,
      badge: "Application Update",
      badgeBg: "#f1f5f9",
      badgeColor: "#475569",
      heading: "Thank you for applying to TrussQA",
      paragraphs: [
        `Hi ${safeFirstName},`,
        `Thank you so much for taking the time to apply for the <strong>${safeJobTitle}</strong> role and for your interest in what we're building at TrussQA.`,
        `We had a strong pool of applicants for this opening, and after carefully reviewing your profile, we've decided not to move forward with your application at this time.`,
        `This isn't a reflection of your potential—we're a small team hiring for very specific needs right now. We'll keep your resume on file for future openings, and we genuinely wish you the very best with your job search and upcoming projects.`,
      ],
    },
  };

  const tpl = templates[status] || {
    subject: `Application Update — ${jobTitle} at TrussQA`,
    badge: "Status Update",
    badgeBg: "#e0e7ff",
    badgeColor: "#3730a3",
    heading: `Update on your ${safeJobTitle} application`,
    paragraphs: [
      `Hi ${safeFirstName},`,
      `Your application status for <strong>${safeJobTitle}</strong> at TrussQA has been updated to <strong>${safeStatus}</strong>.`,
    ],
  };

  const bodyHtml = tpl.paragraphs
    .map(
      (p) =>
        `<p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.65; color: #334155;">${p}</p>`
    )
    .join("");

  const html = `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    </head>
    <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 36px 16px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 580px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);">
              <!-- Dark Header -->
              <tr>
                <td style="background-color: #020617; padding: 26px 32px;">
                  <span style="font-size: 22px; font-weight: 900; letter-spacing: -0.03em; color: #ffffff;">TrussQA<span style="color: #6366f1;">.</span></span>
                  <span style="float: right; font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.08em; padding-top: 6px;">Careers</span>
                </td>
              </tr>
              <!-- Main Content -->
              <tr>
                <td style="padding: 36px 32px 28px 32px;">
                  <span style="display: inline-block; padding: 5px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; border-radius: 999px; background-color: ${tpl.badgeBg}; color: ${tpl.badgeColor}; margin-bottom: 16px;">
                    ${tpl.badge}
                  </span>
                  <h1 style="margin: 0 0 20px 0; font-size: 22px; font-weight: 800; letter-spacing: -0.02em; color: #0f172a; line-height: 1.3;">
                    ${tpl.heading}
                  </h1>
                  ${bodyHtml}
                  ${noteHtml}
                  <p style="margin: 28px 0 0 0; font-size: 14px; line-height: 1.6; color: #475569;">
                    Best regards,<br />
                    <strong style="color: #0f172a;">TrussQA Hiring Team</strong>
                  </p>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 32px; text-align: center;">
                  <p style="margin: 0; font-size: 12px; color: #64748b;">
                    TrussQA · Client QA &amp; Scope Sign-Off Portal
                  </p>
                  <p style="margin: 6px 0 0 0; font-size: 11px; color: #94a3b8;">
                    You're receiving this email because you applied for the ${safeJobTitle} position at TrussQA.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>
  `;

  const plainFirstName = fullName.trim().split(" ")[0] || fullName;
  const plainText = [
    ...tpl.paragraphs.map((p) =>
      p
        .replace(/<\/?strong>/g, "")
        .replace(safeFirstName, plainFirstName)
        .replace(safeJobTitle, jobTitle)
        .replace(safeStatus, status)
    ),
    customNote?.trim() ? `\nNote from our Hiring Team:\n${customNote.trim()}` : "",
    `\nBest regards,\nTrussQA Hiring Team`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return { subject: tpl.subject, html, text: plainText };
}

export async function GET(req: Request) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 20));
    const skip = (page - 1) * limit;

    const { db } = await connectToDatabase();
    const collection = db.collection("job_applications");

    const [applications, total] = await Promise.all([
      collection.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments({}),
    ]);

    return NextResponse.json({
      applications: applications.map((a) => ({
        ...a,
        _id: a._id.toString(),
      })),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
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
    const ip = getClientIp(req);
    const rate = await checkRateLimit({
      key: `job_apply:${ip}`,
      limit: 5,
      windowMs: 60 * 60 * 1000, // 5 applications per hour
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many applications submitted from this IP. Please try again later.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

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

    // Send automatic confirmation email to applicant
    const transporter = createMailTransporter({ optional: true });
    if (transporter) {
      try {
        const { subject, html, text } = buildEmailContent(
          "applied",
          record.fullName,
          record.jobTitle
        );
        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: record.email,
          subject,
          text,
          html,
        });
      } catch (mailErr) {
        console.error("Failed to send application confirmation email:", mailErr);
      }
    }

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
  const authError = await requireAdmin(req);
  if (authError) return authError;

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
      const transporter = createMailTransporter({ optional: true });
      if (transporter) {
        const { subject, html, text } = buildEmailContent(
          status,
          appDoc.fullName,
          appDoc.jobTitle,
          customNote
        );

        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: appDoc.email,
          subject,
          text,
          html,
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
  const authError = await requireAdmin(req);
  if (authError) return authError;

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