import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import nodemailer from "nodemailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getTransporter() { //gets the communication moduler
  return nodemailer.createTransport({ // makes the communication
    host: process.env.SMTP_HOST || "smtp.gmail.com", //featches the communication eamail from the SMTP_HOST
    port: Number(process.env.SMTP_PORT) || 587, // get's the PORT it is required to send on
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD || process.env.SMTP_PASS,
    },
  });
}

function escapeHtml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildAdminEmailHtml(subject: string, message: string, category: string) {
  const badgeColor =
    category === "security"
      ? { bg: "#fef2f2", text: "#b91c1c", label: "Security Notice" }
      : category === "policy"
      ? { bg: "#eef2ff", text: "#4338ca", label: "Policy Update" }
      : { bg: "#f0fdf4", text: "#15803d", label: "Platform Update" };

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
      <div style="padding: 24px 28px; border-bottom: 1px solid #f1f5f9; background: #f8fafc;">
        <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; padding: 4px 10px; border-radius: 999px; background: ${badgeColor.bg}; color: ${badgeColor.text};">
          ${badgeColor.label}
        </span>
        <h1 style="margin: 12px 0 0; font-size: 20px; font-weight: 800; color: #0f172a;">
          ${escapeHtml(subject)}
        </h1>
      </div>
      <div style="padding: 24px 28px; color: #334155; font-size: 14px; line-height: 1.65; white-space: pre-wrap;">${escapeHtml(
        message
      )}</div>
      <div style="padding: 16px 28px; background: #f8fafc; border-top: 1px solid #f1f5f9; font-size: 12px; color: #64748b;">
        Sent by TrussQA Website Ops • Please do not reply directly unless requested.
      </div>
    </div>
  `;
}

// GET: Live System Health & Diagnostics
export async function GET() {
  try {
    const start = Date.now();
    const { db } = await connectToDatabase();
    await db.command({ ping: 1 });
    const dbLatencyMs = Date.now() - start;

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [stuckPendingQuotes, totalReports, projectsWithBranding] = await Promise.all([
      db.collection("reports").countDocuments({
        "scopeApproval.approvalStatus": "pending_review",
        updatedAt: { $lt: sevenDaysAgo },
      }),
      db.collection("reports").countDocuments({}),
      db.collection("projects").countDocuments({
        branding: { $exists: true, $ne: null },
      }),
    ]);

    return NextResponse.json({
      status: "ok",
      db: {
        connected: true,
        latencyMs: dbLatencyMs,
      },
      smtpConfigured: Boolean(
        process.env.SMTP_USER && (process.env.SMTP_PASSWORD || process.env.SMTP_PASS)
      ),
      diagnostics: {
        stuckPendingQuotes,
        totalReports,
        projectsWithBranding,
      },
      checkedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "error",
        db: { connected: false, latencyMs: null },
        error: error.message || "Health check failed",
      },
      { status: 500 }
    );
  }
}

// POST: SMTP Test, Broadcast Email, or Individual Account Email
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, testEmail, mode, recipientEmail, subject, message, category } = body;

    const smtpPass = process.env.SMTP_PASSWORD || process.env.SMTP_PASS;
    if (!process.env.SMTP_USER || !smtpPass) {
      return NextResponse.json(
        { error: "SMTP credentials (SMTP_USER / SMTP_PASSWORD) are not configured in .env" },
        { status: 500 }
      );
    }

    const transporter = getTransporter();
    const fromAddress =
      process.env.SMTP_FROM || `"TrussQA Ops" <${process.env.SMTP_USER}>`;

    // 1. Test SMTP Connection
    if (action === "test_smtp") {
      const target = (testEmail || process.env.SMTP_USER || "").trim();
      if (!target) {
        return NextResponse.json({ error: "Enter a recipient email for the test." }, { status: 400 });
      }

      await transporter.sendMail({
        from: fromAddress,
        to: target,
        subject: "TrussQA Admin — SMTP Health Check Passed",
        text: `Your SMTP connection is live and working.\nTimestamp: ${new Date().toISOString()}`,
        html: buildAdminEmailHtml(
          "SMTP Health Check Passed",
          `Your TrussQA Gmail/SMTP configuration is live and delivering emails normally.\n\nChecked at: ${new Date().toLocaleString()}`,
          "update"
        ),
      });

      return NextResponse.json({
        success: true,
        message: `Test email sent to ${target}`,
      });
    }

    // 2. Send Email (Individual or Broadcast to all agencies/owners)
    if (action === "send_email") {
      if (!subject?.trim() || !message?.trim()) {
        return NextResponse.json(
          { error: "Subject and message body are required." },
          { status: 400 }
        );
      }

      const emailCategory = category || "update";
      const html = buildAdminEmailHtml(subject.trim(), message.trim(), emailCategory);

      if (mode === "broadcast") {
        const { db } = await connectToDatabase();
        const [agencies, projects] = await Promise.all([
          db.collection("agencies").find({}, { projection: { email: 1 } }).toArray(),
          db.collection("projects").find({}, { projection: { ownerEmail: 1 } }).toArray(),
        ]);

        const emailSet = new Set<string>();
        for (const a of agencies) {
          if (a.email) emailSet.add(a.email.toLowerCase().trim());
        }
        for (const p of projects) {
          if (p.ownerEmail) emailSet.add(p.ownerEmail.toLowerCase().trim());
        }

        const recipients = Array.from(emailSet);
        if (recipients.length === 0) {
          return NextResponse.json({ error: "No agency or owner emails found." }, { status: 404 });
        }

        // Send via BCC so agencies cannot see each other's emails
        await transporter.sendMail({
          from: fromAddress,
          to: process.env.SMTP_USER,
          bcc: recipients,
          subject: subject.trim(),
          text: message.trim(),
          html,
        });

        return NextResponse.json({
          success: true,
          recipientCount: recipients.length,
          message: `Broadcast sent to ${recipients.length} unique accounts.`,
        });
      }

      // Individual company/account alert
      if (!recipientEmail?.trim()) {
        return NextResponse.json(
          { error: "Recipient email is required for individual messages." },
          { status: 400 }
        );
      }

      await transporter.sendMail({
        from: fromAddress,
        to: recipientEmail.trim(),
        subject: subject.trim(),
        text: message.trim(),
        html,
      });

      return NextResponse.json({
        success: true,
        recipientCount: 1,
        message: `Email sent to ${recipientEmail.trim()}`,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to execute ops action" },
      { status: 500 }
    );
  }
}