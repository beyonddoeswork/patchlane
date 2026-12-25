import nodemailer from "nodemailer";

export interface EmailBranding {
  agencyName?: string;
  logoUrl?: string;
  accentColor?: string;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function createMailTransporter({ optional = false }: { optional?: boolean } = {}) {
  const user = process.env.SMTP_USER?.trim();
  const pass = (process.env.SMTP_PASSWORD || process.env.SMTP_PASS)?.trim();

  if (!user || !pass) {
    if (optional) return null;
    throw new Error(
      `SMTP Credentials missing! user: ${user ? "present" : "undefined"}, pass: ${pass ? "present" : "undefined"}`
    );
  }

  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 465);

  if (host) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });
}

function getTransporter() {
  return createMailTransporter()!;
}

// Automatically resolve the current live URL
export function getBaseUrl(explicitOrigin?: string | null) {
  if (explicitOrigin && explicitOrigin.startsWith("http")) {
    return explicitOrigin.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  if (process.env.NEXT_PUBLIC_APP_URL && !process.env.NEXT_PUBLIC_APP_URL.includes("localhost")) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  return "http://localhost:3000";
}

// Helper to render white-labeled email header
function renderBrandHeader(branding?: EmailBranding) {
  const accent = branding?.accentColor || "#4f46e5";
  const agencyName = branding?.agencyName?.trim();
  const logoUrl = branding?.logoUrl?.trim();

  if (logoUrl || agencyName) {
    return `
      <div style="margin-bottom: 24px; display: flex; align-items: center; gap: 10px;">
        ${
          logoUrl
            ? `<img src="${logoUrl}" alt="${escapeHtml(agencyName || "Agency Logo")}" style="height: 28px; max-width: 140px; object-fit: contain; display: block; border-radius: 4px;" />`
            : ""
        }
        ${
          agencyName
            ? `<span style="font-size: 20px; font-weight: 800; color: #0f172a; letter-spacing: -0.02em;">${escapeHtml(agencyName)}</span>`
            : ""
        }
      </div>
    `;
  }

  return `
    <div style="margin-bottom: 24px;">
      <span style="font-size: 24px; font-weight: 900; color: #0f172a; letter-spacing: -0.03em;">
        TrussQA<span style="color: ${accent};">.</span>
      </span>
    </div>
  `;
}

// Helper to build the "From" header and footer attribution
function getBrandMeta(branding?: EmailBranding, defaultFromName = "TrussQA") {
  const agencyName = branding?.agencyName?.trim();
  const accent = branding?.accentColor || "#4f46e5";
  const fromName = agencyName ? `${agencyName} (via TrussQA)` : defaultFromName;
  const footerAttribution = agencyName
    ? `Sent by TrussQA on behalf of <strong>${escapeHtml(agencyName)}</strong>.`
    : `Automated notification sent via TrussQA.`;

  return { agencyName, accent, fromName, footerAttribution };
}

// 1. Developer Invitation Email
interface InviteMailOptions {
  to: string;
  projectName: string;
  projectSlug: string;
  role: string;
  temporaryPassword?: string;
  isExistingUser: boolean;
  appUrl?: string;
}

export async function sendDeveloperInviteEmail({
  to,
  projectName,
  projectSlug,
  role,
  temporaryPassword,
  isExistingUser,
  appUrl,
}: InviteMailOptions) {
  const transporter = getTransporter();
  const baseUrl = getBaseUrl(appUrl);
  const loginUrl = `${baseUrl}/login`;

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
      <div style="margin-bottom: 24px;">
        <span style="font-size: 24px; font-weight: 900; color: #0f172a; letter-spacing: -0.03em;">
          TrussQA<span style="color: #4f46e5;">.</span>
        </span>
      </div>

      <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 12px;">
        You've been added to ${escapeHtml(projectName)}
      </h2>

      <p style="font-size: 14px; color: #475569; line-height: 1.6; margin-bottom: 20px;">
        An agency owner or manager has assigned you as a <strong>${escapeHtml(role)}</strong> for the project workspace: 
        <code style="background-color: #f1f5f9; padding: 2px 6px; border-radius: 4px; color: #4f46e5; font-family: monospace;">/report/${escapeHtml(projectSlug)}</code>.
      </p>

      ${
        !isExistingUser && temporaryPassword
          ? `
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <p style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-top: 0; margin-bottom: 8px;">
            Your Login Credentials
          </p>
          <div style="font-size: 13px; color: #1e293b; margin-bottom: 4px;">
            <strong>Email:</strong> ${escapeHtml(to)}
          </div>
          <div style="font-size: 13px; color: #1e293b;">
            <strong>Temporary Password:</strong> <code style="background-color: #e0e7ff; color: #3730a3; padding: 2px 6px; border-radius: 4px; font-weight: 600;">${escapeHtml(temporaryPassword)}</code>
          </div>
        </div>
        `
          : `
        <p style="font-size: 14px; color: #475569; margin-bottom: 24px;">
          You already have an existing TrussQA account. Log in with your standard credentials to access this new workspace.
        </p>
        `
      }

      <div style="margin-bottom: 28px;">
        <a href="${loginUrl}" style="background-color: #4f46e5; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 24px; border-radius: 8px; display: inline-block;">
          Sign In to Project Console &rarr;
        </a>
      </div>

      <p style="font-size: 12px; color: #94a3b8; line-height: 1.5; margin: 0; border-top: 1px solid #f1f5f9; padding-top: 16px;">
        If you did not expect this invitation, you can safely ignore this email.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: `"TrussQA" <${process.env.SMTP_USER}>`,
    to,
    subject: `You've been invited to ${projectName} on TrussQA`,
    html: htmlContent,
  });
}

// 2. Developer Removal Notification
interface RemovalMailOptions {
  to: string;
  projectName: string;
  projectSlug: string;
  reason: string;
}

export async function sendDeveloperRemovalEmail({
  to,
  projectName,
  projectSlug,
  reason,
}: RemovalMailOptions) {
  const transporter = getTransporter();

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
      <div style="margin-bottom: 24px;">
        <span style="font-size: 24px; font-weight: 900; color: #0f172a; letter-spacing: -0.03em;">
          TrussQA<span style="color: #4f46e5;">.</span>
        </span>
      </div>

      <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 12px;">
        Workspace Access Update: ${escapeHtml(projectName)}
      </h2>

      <p style="font-size: 14px; color: #475569; line-height: 1.6; margin-bottom: 16px;">
        Your developer access to the project <strong>${escapeHtml(projectName)}</strong> (<code>/report/${escapeHtml(projectSlug)}</code>) has been revoked by the project manager.
      </p>

      <div style="background-color: #fff1f2; border: 1px solid #fecdd3; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
        <p style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #be123c; margin-top: 0; margin-bottom: 6px;">
          Reason Specified
        </p>
        <p style="font-size: 13px; color: #881337; margin: 0; line-height: 1.5;">
          ${escapeHtml(reason || "Project assignment completed or reallocated.")}
        </p>
      </div>

      <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin: 0; border-top: 1px solid #f1f5f9; padding-top: 16px;">
        If you believe this was done in error, please reach out directly to your agency lead or project manager.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: `"TrussQA" <${process.env.SMTP_USER}>`,
    to,
    subject: `Access revoked for project: ${projectName}`,
    html: htmlContent,
  });
}

// 3. Client Submission Confirmation
interface ClientConfirmMailOptions {
  to: string;
  projectName: string;
  summary: string;
  url?: string;
  branding?: EmailBranding;
}

export async function sendClientReportConfirmationEmail({
  to,
  projectName,
  summary,
  url,
  branding,
}: ClientConfirmMailOptions) {
  const transporter = getTransporter();
  const { agencyName, fromName, footerAttribution } = getBrandMeta(branding, "TrussQA Support");
  const headerHtml = renderBrandHeader(branding);

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
      ${headerHtml}

      <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 12px;">
        We've received your request!
      </h2>

      <p style="font-size: 14px; color: #475569; line-height: 1.6; margin-bottom: 16px;">
        Thank you for submitting your feedback for <strong>${escapeHtml(projectName)}</strong>. ${agencyName ? `The <strong>${escapeHtml(agencyName)}</strong> team` : "Our development team"} has received the item and is actively reviewing it.
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
        <p style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-top: 0; margin-bottom: 8px;">
          Ticket Summary
        </p>
        <div style="font-size: 14px; font-weight: 600; color: #0f172a; margin-bottom: 4px;">
          "${escapeHtml(summary)}"
        </div>
        ${url ? `<div style="font-size: 12px; color: #64748b;"><strong>Page URL:</strong> ${escapeHtml(url)}</div>` : ""}
      </div>

      <p style="font-size: 13px; color: #475569; line-height: 1.5; margin-bottom: 24px;">
        You will receive further updates as the team investigates and updates the status of this ticket.
      </p>

      <p style="font-size: 12px; color: #94a3b8; line-height: 1.5; margin: 0; border-top: 1px solid #f1f5f9; padding-top: 16px;">
        ${footerAttribution}
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: `"${fromName}" <${process.env.SMTP_USER}>`,
    to,
    subject: `Request Received: ${summary}`,
    html: htmlContent,
  });
}

// 4. Password Reset Notice Dispatcher
interface PasswordResetNoticeOptions {
  to: string;
  newPassword?: string;
  resetLink?: string;
  resetBy: string;
  appUrl?: string;
}

export async function sendPasswordResetNoticeEmail({
  to,
  newPassword,
  resetLink,
  resetBy,
  appUrl,
}: PasswordResetNoticeOptions) {
  const transporter = getTransporter();
  const baseUrl = getBaseUrl(appUrl);
  const loginUrl = `${baseUrl}/login`;

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
      <div style="margin-bottom: 24px;">
        <span style="font-size: 24px; font-weight: 900; color: #0f172a; letter-spacing: -0.03em;">
          TrussQA<span style="color: #4f46e5;">.</span>
        </span>
      </div>

      <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 12px;">
        Your password has been reset
      </h2>

      <p style="font-size: 14px; color: #475569; line-height: 1.6; margin-bottom: 20px;">
        A password reset for your account (<strong>${escapeHtml(to)}</strong>) was processed by your <strong>${escapeHtml(resetBy)}</strong>.
      </p>

      ${
        newPassword
          ? `
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <p style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-top: 0; margin-bottom: 8px;">
            Your New Password
          </p>
          <div style="font-size: 13px; color: #1e293b; margin-bottom: 4px;">
            <strong>Email:</strong> ${escapeHtml(to)}
          </div>
          <div style="font-size: 13px; color: #1e293b;">
            <strong>Temporary Password:</strong> <code style="background-color: #e0e7ff; color: #3730a3; padding: 2px 6px; border-radius: 4px; font-weight: 600;">${escapeHtml(newPassword)}</code>
          </div>
        </div>
        `
          : ""
      }

      ${
        resetLink
          ? `
        <div style="margin-bottom: 28px;">
          <a href="${resetLink}" style="background-color: #4f46e5; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 24px; border-radius: 8px; display: inline-block;">
            Reset Your Password &rarr;
          </a>
        </div>
        `
          : `
        <div style="margin-bottom: 28px;">
          <a href="${loginUrl}" style="background-color: #4f46e5; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 24px; border-radius: 8px; display: inline-block;">
            Sign In with New Password &rarr;
          </a>
        </div>
        `
      }

      <p style="font-size: 12px; color: #94a3b8; line-height: 1.5; margin: 0; border-top: 1px solid #f1f5f9; padding-top: 16px;">
        If you did not expect this password reset, please contact your project manager or team admin immediately.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: `"TrussQA Security" <${process.env.SMTP_USER}>`,
    to,
    subject: `Password Reset Notice: TrussQA Account`,
    html: htmlContent,
  });
}

// 5. Scope Expansion (Billable) Digital Sign-Off Request Email
interface ScopeApprovalEmailOptions {
  to: string;
  projectName: string;
  projectSlug: string;
  ticketId: string;
  ticketSummary: string;
  amount: number | string;
  currency: string;
  hours?: number | string;
  developerNotes?: string;
  appUrl?: string;
  branding?: EmailBranding;
}

export async function sendScopeApprovalRequestEmail({
  to,
  projectName,
  projectSlug,
  ticketId,
  ticketSummary,
  amount,
  currency,
  hours,
  developerNotes,
  appUrl,
  branding,
}: ScopeApprovalEmailOptions) {
  const transporter = getTransporter();
  const baseUrl = getBaseUrl(appUrl);
  const approvalUrl = `${baseUrl}/report/${projectSlug}/approve/${ticketId}`;
  const formattedPrice = currency === "INR" ? `₹${amount}` : `$${amount}`;
  const { agencyName, accent, fromName, footerAttribution } = getBrandMeta(branding, "TrussQA Workspaces");
  const headerHtml = renderBrandHeader(branding);

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 32px 24px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
      ${headerHtml}

      <div style="display: inline-block; background-color: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px;">
        Scope Authorization Required
      </div>

      <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 12px;">
        Scope Expansion Quote: ${escapeHtml(projectName)}
      </h2>

      <p style="font-size: 14px; color: #475569; line-height: 1.6; margin-bottom: 20px;">
        ${agencyName ? `The team at <strong>${escapeHtml(agencyName)}</strong>` : `The engineering team for <strong>${escapeHtml(projectName)}</strong>`} has reviewed your feedback item. Because this request represents new capabilities outside standard warranty coverage, work has been paused pending your digital authorization.
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 18px; margin-bottom: 24px;">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 4px;">
          Requested Ticket
        </div>
        <div style="font-size: 14px; font-weight: 600; color: #0f172a; margin-bottom: 16px;">
          "${escapeHtml(ticketSummary)}"
        </div>

        <div style="display: flex; gap: 20px; border-top: 1px solid #e2e8f0; padding-top: 14px; margin-bottom: 14px;">
          <div>
            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 2px;">
              Authorized Quote
            </div>
            <div style="font-size: 18px; font-weight: 800; color: ${accent};">
              ${escapeHtml(String(formattedPrice))}
            </div>
          </div>
          ${
            hours
              ? `
          <div style="margin-left: 20px;">
            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 2px;">
              Allocated Time
            </div>
            <div style="font-size: 18px; font-weight: 800; color: #0f172a;">
              ${escapeHtml(String(hours))} hrs
            </div>
          </div>
          `
              : ""
          }
        </div>

        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 4px;">
          Scope Notes & Technical Summary
        </div>
        <div style="font-size: 13px; color: #334155; line-height: 1.5; margin: 0;">
          ${escapeHtml(developerNotes || "Out-of-warranty deliverable and scope expansion.")}
        </div>
      </div>

      <div style="margin-bottom: 28px;">
        <a href="${approvalUrl}" style="background-color: ${accent}; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 700; padding: 13px 26px; border-radius: 8px; display: inline-block;">
          Review & Digitally Sign Scope &rarr;
        </a>
      </div>

      <p style="font-size: 12px; color: #94a3b8; line-height: 1.5; margin: 0; border-top: 1px solid #f1f5f9; padding-top: 16px;">
        ${footerAttribution} Authorized digital signatures are recorded with timestamp and verification audit hashing for contract and invoicing compliance.
      </p>
    </div>
  `;

  const subject = agencyName
    ? `[Approval Required] Scope Quote from ${agencyName} — ${projectName}`
    : `[Approval Required] Scope Expansion for ${projectName}: ${ticketSummary}`;

  await transporter.sendMail({
    from: `"${fromName}" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html: htmlContent,
  });
}

// 6. Sign-off Confirmation Receipt to Client & Agency Lead
interface ScopeApprovedConfirmationOptions {
  to: string;
  projectName: string;
  ticketSummary: string;
  amount: number | string;
  currency: string;
  signerName: string;
  signerEmail: string;
  signerPhone: string;
  signedAt: string;
  auditToken: string;
  branding?: EmailBranding;
}

export async function sendScopeApprovedConfirmationEmail({
  to,
  projectName,
  ticketSummary,
  amount,
  currency,
  signerName,
  signerEmail,
  signerPhone,
  signedAt,
  auditToken,
  branding,
}: ScopeApprovedConfirmationOptions) {
  const transporter = getTransporter();
  const formattedPrice = currency === "INR" ? `₹${amount}` : `$${amount}`;
  const { agencyName, accent, fromName, footerAttribution } = getBrandMeta(branding, "TrussQA Compliance");
  const headerHtml = renderBrandHeader(branding);

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 32px 24px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
      ${headerHtml}

      <div style="display: inline-block; background-color: #ecfdf5; border: 1px solid #a7f3d0; color: #047857; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px;">
        ✓ Digitally Authorized & Executed
      </div>

      <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 12px;">
        Change Order Sign-Off Receipt: ${escapeHtml(projectName)}
      </h2>

      <p style="font-size: 14px; color: #475569; line-height: 1.6; margin-bottom: 20px;">
        Digital authorization has been recorded for the following out-of-warranty item. ${agencyName ? `<strong>${escapeHtml(agencyName)}</strong> has` : "The development team has"} been notified to proceed.
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 18px; margin-bottom: 24px;">
        <div style="font-size: 13px; font-weight: 600; color: #0f172a; margin-bottom: 12px;">
          Item: "${escapeHtml(ticketSummary)}"
        </div>
        <div style="font-size: 15px; font-weight: 800; color: ${accent}; margin-bottom: 14px;">
          Approved Cost: ${escapeHtml(String(formattedPrice))}
        </div>

        <div style="border-top: 1px solid #e2e8f0; padding-top: 12px; font-size: 12px; color: #475569; line-height: 1.6;">
          <div><strong>Authorized Signer:</strong> ${escapeHtml(signerName)}</div>
          <div><strong>Signer Contact:</strong> ${escapeHtml(signerEmail)} | ${escapeHtml(signerPhone)}</div>
          <div><strong>Signed Timestamp:</strong> ${escapeHtml(signedAt)}</div>
          <div style="margin-top: 8px; word-break: break-all; font-family: monospace; font-size: 10px; color: #64748b;">
            <strong>Verification Audit Hash:</strong> ${escapeHtml(auditToken)}
          </div>
        </div>
      </div>

      <p style="font-size: 12px; color: #94a3b8; line-height: 1.5; margin: 0; border-top: 1px solid #f1f5f9; padding-top: 16px;">
        ${footerAttribution} This document serves as an immutable confirmation record for both client and agency billing.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: `"${fromName}" <${process.env.SMTP_USER}>`,
    to,
    subject: `[Signed Scope Receipt] ${projectName}: ${ticketSummary}`,
    html: htmlContent,
  });
}