import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { adminAuth } from "@/lib/firebaseAdmin";
import { requireAdmin } from "@/lib/adminAuth";
import {
  sendDeveloperInviteEmail,
  sendDeveloperRemovalEmail,
  sendPasswordResetNoticeEmail,
} from "@/lib/mail";
import nodemailer from "nodemailer";
import crypto from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function generateAccessCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD || process.env.SMTP_PASS,
    },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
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

async function sendSuspensionStatusEmail({
  to,
  projectName,
  projectSlug,
  isSuspended,
  reason,
}: {
  to: string;
  projectName: string;
  projectSlug: string;
  isSuspended: boolean;
  reason: string;
}) {
  const smtpPass = process.env.SMTP_PASSWORD || process.env.SMTP_PASS;
  if (!process.env.SMTP_USER || !smtpPass) return;

  const transporter = getTransporter();
  const fromAddress =
    process.env.SMTP_FROM || `"TrussQA Ops" <${process.env.SMTP_USER}>`;

  const subject = isSuspended
    ? `Action Required: Project "${projectName}" Has Been Suspended`
    : `Good News: Project "${projectName}" Has Been Reactivated`;

  const badge = isSuspended
    ? { bg: "#fef2f2", text: "#b91c1c", label: "Workspace Suspended" }
    : { bg: "#f0fdf4", text: "#15803d", label: "Workspace Reactivated" };

  const bodyHtml = isSuspended
    ? `
      <p style="margin: 0 0 12px;">Your TrussQA project <strong>${escapeHtml(projectName)}</strong> (<code>/${escapeHtml(projectSlug)}</code>) has been suspended by our operations team.</p>
      <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px; padding: 14px; margin: 16px 0;">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #b91c1c; margin-bottom: 4px;">Reason Provided</div>
        <div style="color: #7f1d1d; font-size: 14px; white-space: pre-wrap;">${escapeHtml(reason)}</div>
      </div>
      <p style="margin: 12px 0 0;">While suspended, the client report portal for this project is paused. No data or reports have been deleted. Please contact TrussQA support to resolve this and restore access.</p>
    `
    : `
      <p style="margin: 0 0 12px;">Your TrussQA project <strong>${escapeHtml(projectName)}</strong> (<code>/${escapeHtml(projectSlug)}</code>) has been reactivated and is live again.</p>
      <p style="margin: 0;">Your client report portal and dashboard access have been fully restored.</p>
    `;

  await transporter.sendMail({
    from: fromAddress,
    to,
    subject,
    text: isSuspended
      ? `Your TrussQA project "${projectName}" (/${projectSlug}) has been suspended.\n\nReason: ${reason}\n\nPlease contact TrussQA to restore access.`
      : `Your TrussQA project "${projectName}" (/${projectSlug}) has been reactivated and is live again.`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
        <div style="padding: 24px 28px; border-bottom: 1px solid #f1f5f9; background: #f8fafc;">
          <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; padding: 4px 10px; border-radius: 999px; background: ${badge.bg}; color: ${badge.text};">
            ${badge.label}
          </span>
          <h1 style="margin: 12px 0 0; font-size: 20px; font-weight: 800; color: #0f172a;">
            ${escapeHtml(subject)}
          </h1>
        </div>
        <div style="padding: 24px 28px; color: #334155; font-size: 14px; line-height: 1.65;">
          ${bodyHtml}
        </div>
        <div style="padding: 16px 28px; background: #f8fafc; border-top: 1px solid #f1f5f9; font-size: 12px; color: #64748b;">
          Sent by TrussQA Website Ops • Reply to this email or use the Contact page if you need assistance.
        </div>
      </div>
    `,
  });
}

export async function GET(req: Request) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const { db } = await connectToDatabase();
    const [companies, projects, reports] = await Promise.all([
      db.collection("agencies").find({}).sort({ createdAt: -1 }).toArray(),
      db.collection("projects").find({}).sort({ createdAt: -1 }).toArray(),
      db.collection("reports").find({}).sort({ createdAt: -1 }).toArray(),
    ]);

    const reportsByProject = new Map<string, number>();
    let approvedCount = 0;
    let pendingCount = 0;
    let approvedInrTotal = 0;
    let approvedUsdTotal = 0;
    const auditLogs: any[] = [];

    for (const r of reports) {
      if (r.projectId) {
        reportsByProject.set(r.projectId, (reportsByProject.get(r.projectId) || 0) + 1);
      }

      const approvalStatus = r.scopeApproval?.approvalStatus;
      if (approvalStatus === "pending_review") {
        pendingCount += 1;
      }

      if (approvalStatus === "approved") {
        approvedCount += 1;
        const est = r.scopeApproval?.estimate;
        const amt = Number(est?.amount) || 0;
        const curr = est?.currency || "INR";
        if (curr === "INR") approvedInrTotal += amt;
        else if (curr === "USD") approvedUsdTotal += amt;

        const signOff = r.scopeApproval?.signOff || {};
        auditLogs.push({
          id: r._id.toString(),
          projectId: r.projectId,
          summary: r.summary || "Scope Expansion",
          amount: amt,
          currency: curr,
          signerName: signOff.signerName || signOff.clientName || "Unknown",
          signerEmail: signOff.signerEmail || signOff.clientEmail || "N/A",
          signedAt: signOff.signedAt || r.updatedAt || r.createdAt,
          auditToken: signOff.auditToken || "",
        });
      }
    }

    auditLogs.sort(
      (a, b) => new Date(b.signedAt || 0).getTime() - new Date(a.signedAt || 0).getTime()
    );

    const projectsByOwner = new Map<string, number>();
    for (const p of projects) {
      const owner = (p.ownerEmail || "").toLowerCase().trim();
      if (owner) {
        projectsByOwner.set(owner, (projectsByOwner.get(owner) || 0) + 1);
      }
    }

    return NextResponse.json({
      stats: {
        totalAgencies: companies.length,
        totalProjects: projects.length,
        totalReports: reports.length,
        approvedScopeCount: approvedCount,
        pendingScopeCount: pendingCount,
        approvedInrTotal,
        approvedUsdTotal,
      },
      companies: companies.map((c) => {
        const email = (c.email || "").toLowerCase().trim();
        return {
          id: c._id.toString(),
          agencyName: c.agencyName || "Unnamed Studio",
          email: c.email,
          phone: c.phone || "N/A",
          plan: c.plan || "enterprise",
          projectCount: projectsByOwner.get(email) || 0,
          createdAt: c.createdAt,
        };
      }),
      projects: projects.map((p) => ({
        id: p._id.toString(),
        name: p.name,
        slug: p.slug,
        ownerEmail: p.ownerEmail,
        accessCode: p.accessCode || "",
        branding: p.branding || null,
        isSuspended: Boolean(p.isSuspended),
        suspensionReason: p.suspensionReason || "",
        reportCount: reportsByProject.get(p.slug) || 0,
        assignedDevelopers: p.assignedDevelopers || [],
        createdAt: p.createdAt,
      })),
      auditLogs,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to load admin data" },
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
      action,
      companyName,
      ownerEmail,
      phone,
      projectSlug,
      developerEmail,
      role,
      reason,
      targetEmail,
      customPassword,
      resetBy,
      isSuspended,
    } = body;

    const { db } = await connectToDatabase();

    const originHeader = req.headers.get("origin");
    const hostHeader = req.headers.get("host");
    const requestAppUrl = originHeader || (hostHeader ? `https://${hostHeader}` : undefined);

    // 1. Create client company
    if (action === "create_company") {
      if (!ownerEmail || !companyName) {
        return NextResponse.json(
          { error: "Company name and owner email are required" },
          { status: 400 }
        );
      }

      await db.collection("agencies").updateOne(
        { email: ownerEmail.toLowerCase().trim() },
        {
          $set: {
            agencyName: companyName,
            phone: phone || "",
            plan: "enterprise_managed",
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true }
      );

      return NextResponse.json({ success: true, message: "Company provisioned successfully" });
    }

    // 2. Assign Developer + Provision Firebase + Dispatch Email
    if (action === "assign_member") {
      if (!projectSlug || !developerEmail) {
        return NextResponse.json(
          { error: "Project slug and developer email are required" },
          { status: 400 }
        );
      }

      const cleanEmail = developerEmail.toLowerCase().trim();
      const targetProject = await db.collection("projects").findOne({ slug: projectSlug });

      if (!targetProject) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
      }

      let temporaryPassword: string | undefined = undefined;
      let isExistingUser = false;

      try {
        await adminAuth.getUserByEmail(cleanEmail);
        isExistingUser = true;
      } catch (err: any) {
        if (err.code === "auth/user-not-found") {
          temporaryPassword = "Pch_" + crypto.randomBytes(4).toString("hex");
          await adminAuth.createUser({
            email: cleanEmail,
            password: temporaryPassword,
            emailVerified: true,
          });
          isExistingUser = false;
        }
      }

      const memberRole = role || "developer";
      const newMember = {
        email: cleanEmail,
        role: memberRole,
        assignedAt: new Date(),
      };

      await db.collection("projects").updateOne(
        { slug: projectSlug },
        { $pull: { assignedDevelopers: { email: cleanEmail } } as any }
      );

      await db.collection("projects").updateOne(
        { slug: projectSlug },
        { $push: { assignedDevelopers: newMember } as any }
      );

      try {
        await sendDeveloperInviteEmail({
          to: cleanEmail,
          projectName: targetProject.name || projectSlug,
          projectSlug: targetProject.slug,
          role: memberRole,
          temporaryPassword,
          isExistingUser,
          appUrl: requestAppUrl,
        });
      } catch (mailErr) {
        console.error("Invite email failed:", mailErr);
      }

      return NextResponse.json({
        success: true,
        member: newMember,
        userProvisioned: !isExistingUser,
        temporaryPassword: temporaryPassword || null,
      });
    }

    // 3. Remove Developer
    if (action === "remove_member") {
      if (!projectSlug || !developerEmail) {
        return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
      }

      const cleanEmail = developerEmail.toLowerCase().trim();
      const targetProject = await db.collection("projects").findOne({ slug: projectSlug });

      await db.collection("projects").updateOne(
        { slug: projectSlug },
        { $pull: { assignedDevelopers: { email: cleanEmail } } as any }
      );

      const otherProjectsCount = await db.collection("projects").countDocuments({
        $or: [{ ownerEmail: cleanEmail }, { "assignedDevelopers.email": cleanEmail }],
      });

      let firebaseAccountDeleted = false;

      if (otherProjectsCount === 0) {
        try {
          const userRecord = await adminAuth.getUserByEmail(cleanEmail);
          if (userRecord?.uid) {
            await adminAuth.deleteUser(userRecord.uid);
            firebaseAccountDeleted = true;
          }
        } catch (authErr: any) {
          console.warn("Firebase Auth deletion notice:", authErr.message);
        }
      }

      if (targetProject) {
        try {
          await sendDeveloperRemovalEmail({
            to: cleanEmail,
            projectName: targetProject.name || projectSlug,
            projectSlug: targetProject.slug,
            reason: reason || "Team roster adjustments.",
          });
        } catch (mailErr) {
          console.error("Removal notification email failed:", mailErr);
        }
      }

      return NextResponse.json({
        success: true,
        message: "Member removed and notified.",
        firebaseAccountDeleted,
      });
    }

    // 4. Reset User Password
    if (action === "reset_password") {
      if (!targetEmail) {
        return NextResponse.json({ error: "Target email is required" }, { status: 400 });
      }

      const cleanEmail = targetEmail.toLowerCase().trim();

      try {
        const userRecord = await adminAuth.getUserByEmail(cleanEmail);
        const newPassword =
          customPassword?.trim() || "Pch_" + crypto.randomBytes(4).toString("hex") + "!";

        await adminAuth.updateUser(userRecord.uid, {
          password: newPassword,
        });

        try {
          await sendPasswordResetNoticeEmail({
            to: cleanEmail,
            newPassword,
            resetBy: resetBy || "TrussQA Super Admin",
            appUrl: requestAppUrl,
          });
        } catch (mailErr) {
          console.error("Password reset notification email failed:", mailErr);
        }

        return NextResponse.json({
          success: true,
          message: `Password successfully updated for ${cleanEmail}`,
          newPassword,
        });
      } catch (authErr: any) {
        if (authErr.code === "auth/user-not-found") {
          return NextResponse.json({ error: "No user found with that email." }, { status: 404 });
        }
        return NextResponse.json(
          { error: authErr.message || "Failed to reset password" },
          { status: 500 }
        );
      }
    }

    // 5. Force-Regenerate Project Access Code
    if (action === "regenerate_code") {
      if (!projectSlug) {
        return NextResponse.json({ error: "Project slug is required" }, { status: 400 });
      }
      const newCode = generateAccessCode();
      await db.collection("projects").updateOne(
        { slug: projectSlug },
        { $set: { accessCode: newCode, updatedAt: new Date() } }
      );
      return NextResponse.json({ success: true, accessCode: newCode });
    }

    // 6. Clear Custom Branding
    if (action === "clear_branding") {
      if (!projectSlug) {
        return NextResponse.json({ error: "Project slug is required" }, { status: 400 });
      }
      await db.collection("projects").updateOne(
        { slug: projectSlug },
        { $unset: { branding: "" }, $set: { updatedAt: new Date() } }
      );
      return NextResponse.json({ success: true, message: "Branding reset to default TrussQA." });
    }

    // 7. Delete Project & Associated Reports/Messages
    if (action === "delete_project") {
      if (!projectSlug) {
        return NextResponse.json({ error: "Project slug is required" }, { status: 400 });
      }
      await Promise.all([
        db.collection("projects").deleteOne({ slug: projectSlug }),
        db.collection("reports").deleteMany({ projectId: projectSlug }),
        db.collection("project_messages").deleteMany({ projectSlug }),
      ]);
      return NextResponse.json({ success: true, message: `Deleted project ${projectSlug}` });
    }

    // 8. Suspend / Reactivate Project + Save Reason + Email Owner
    if (action === "toggle_suspend") {
      if (!projectSlug) {
        return NextResponse.json({ error: "Project slug is required" }, { status: 400 });
      }

      const targetProject = await db.collection("projects").findOne({ slug: projectSlug });
      if (!targetProject) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
      }

      const nextState = Boolean(isSuspended);
      const cleanReason = nextState
        ? (reason || "Administrative review. Please contact TrussQA support.").trim()
        : "";

      await db.collection("projects").updateOne(
        { slug: projectSlug },
        {
          $set: {
            isSuspended: nextState,
            suspensionReason: cleanReason,
            suspendedAt: nextState ? new Date() : null,
            updatedAt: new Date(),
          },
        }
      );

      // Email the project owner
      if (targetProject.ownerEmail) {
        try {
          await sendSuspensionStatusEmail({
            to: targetProject.ownerEmail,
            projectName: targetProject.name || projectSlug,
            projectSlug: targetProject.slug,
            isSuspended: nextState,
            reason: cleanReason,
          });
        } catch (mailErr) {
          console.error("Suspension notification email failed:", mailErr);
        }
      }

      return NextResponse.json({
        success: true,
        isSuspended: nextState,
        suspensionReason: cleanReason,
        message: nextState
          ? `Project "${projectSlug}" suspended and owner emailed.`
          : `Project "${projectSlug}" reactivated and owner notified.`,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed operation" }, { status: 500 });
  }
}