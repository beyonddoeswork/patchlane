"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Database, Eye, Globe2, Trash2, Mail } from "lucide-react";

export default function PrivacyPage() {
  const lastUpdated = "December 19, 2026";
  const effectiveDate = "December 19, 2026";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-600 selection:text-white">
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="font-black text-xl tracking-tight text-slate-900">
            TrussQA<span className="text-indigo-600">.</span>
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-md uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Privacy Policy (India DPDP &amp; IT Act)</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Privacy Policy</h1>
          <p className="text-xs text-slate-500 mt-1">
            Last Updated: {lastUpdated} &bull; Effective Date: {effectiveDate} &bull; Website:{" "}
            <a href="https://trussqa.vercel.app" className="text-indigo-600 hover:underline">
              https://trussqa.vercel.app
            </a>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm space-y-8 text-xs leading-relaxed text-slate-600">
          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              1. Who We Are
            </h2>
            <p>
              This Privacy Policy explains how <strong>TrussQA</strong>, operating the TrussQA service (&quot;TrussQA&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;), collects, uses, stores, shares, and protects personal data when you use our website, application, workspaces, and client portals.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1 text-slate-700">
              <div><strong>Operator:</strong> TrussQA</div>
              <div><strong>Business Address:</strong> (Only Accepting Email, for requirment please mail us to share private address on Email)</div>
              <div><strong>Privacy &amp; Grievance Contact:</strong> <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a></div>
            </div>
            <p>
              This Policy describes our practices under applicable Indian privacy and information-technology laws, including the <strong>Information Technology Act, 2000</strong> and, as and when relevant provisions commence, the <strong>Digital Personal Data Protection Act, 2023 (&quot;DPDP Act&quot;)</strong> and the <strong>Digital Personal Data Protection Rules, 2025 (&quot;DPDP Rules&quot;)</strong>. Nothing in this Policy reduces any right or obligation that already applies under law.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              2. Whose Personal Data We Process &amp; Roles
            </h2>
            <p>Depending on how TrussQA is used, we may process personal data relating to:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Agency owners and workspace administrators.</li>
              <li>Developers, employees, and contractors invited to a workspace.</li>
              <li>Clients and individuals who submit reports or approvals through a client portal.</li>
              <li>Individuals whose information appears in screenshots, attachments, or project records.</li>
              <li>People who contact our support or grievance channels.</li>
            </ul>
            <p>
              If an agency uses TrussQA to collect information about its clients, the agency generally determines the purpose for which that information is collected, and TrussQA processes it to provide the Service on the agency&apos;s instructions. Actual roles depend on the circumstances and may be detailed in a separate Data Processing Agreement.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-600" />
              3. Personal Data We Collect
            </h2>
            <h3 className="text-xs font-bold text-slate-800">3.1 Account &amp; Profile Information</h3>
            <p>
              Name or display name, email address, agency or organisation name, job title or role, avatar preferences, authentication identifiers, and workspace membership/permissions. Passwords are handled directly by <strong>Firebase Authentication</strong> and are not stored by TrussQA in readable form.
            </p>

            <h3 className="text-xs font-bold text-slate-800 pt-1">3.2 Project, Report &amp; Approval Data</h3>
            <p>
              Project names, identifiers, links, access-control settings, developer assignments, workflow status, comments, internal messages, expected-versus-actual behaviour descriptions, issue categories, page URLs, optional submitter contact details, screenshot/file attachments, and approval or sign-off records (including signer name, email, phone if supplied, timestamp, and SHA-256 audit hash).
            </p>

            <h3 className="text-xs font-bold text-slate-800 pt-1">3.3 Technical Diagnostics</h3>
            <p>
              When a client opens a portal, the Service may capture browser/user-agent details, operating system or device category, screen resolution and viewport dimensions, browser language, page URL, access timestamp, and standard hosting/security logs (including IP address where logged by infrastructure providers).
            </p>

            <h3 className="text-xs font-bold text-slate-800 pt-1">3.4 Support, Cookies &amp; Local Storage</h3>
            <p>
              If you contact us, we process your email address and message contents. TrussQA uses essential cookies, local storage, and session storage strictly for authentication, session management, security, and workspace functionality. We do not use third-party advertising cookies. If analytics or tracking technologies are introduced later, this Policy will be updated accordingly.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-600" />
              4. Why We Use Personal Data &amp; Legal Basis
            </h2>
            <p>We process personal data only where permitted by law (such as consent, performance of a requested service, or compliance with legal obligations) to:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Create and manage accounts, authenticate users, and enforce workspace permissions.</li>
              <li>Provide client portals, accept bug reports, capture diagnostics, and display records to authorised workspace members.</li>
              <li>Send transactional messages (invitations, password resets, report confirmations, and scope approval receipts).</li>
              <li>Provide support, respond to complaints, prevent fraud/abuse/spam, and protect security.</li>
              <li>Comply with legal obligations and establish, exercise, or defend legal claims.</li>
            </ul>
            <p className="font-semibold text-slate-800">
              We do not sell personal data to data brokers or advertisers, and we do not use client reports or agency project records for unrelated advertising.
            </p>
            <p>
              Where consent is required, we provide notice and obtain consent through an affirmative action. You may withdraw consent where processing relies on consent, though withdrawing consent does not affect prior lawful processing and may stop certain features from working.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              5. How We Share Personal Data &amp; International Processing
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Infrastructure &amp; Service Providers</strong>: <strong>Vercel</strong> (website hosting and serverless execution), <strong>MongoDB Atlas</strong> (cloud database hosting), <strong>Google Cloud / Firebase</strong> (authentication and cloud services), and <strong>Google SMTP</strong> (transactional email delivery).</li>
              <li><strong>Workspace Users &amp; Agency Customers</strong>: Reports and attachments submitted through an agency&apos;s client portal are visible to authorised members of that agency&apos;s workspace.</li>
              <li><strong>Legal, Safety &amp; Business Transfers</strong>: We may disclose data where required by law or court order, to protect rights/safety/security, or as part of a merger, acquisition, or sale of the Service subject to applicable safeguards.</li>
            </ul>
            <p>
              Some infrastructure providers may process or store data outside India depending on their cloud regions and configuration. We handle cross-border processing in accordance with applicable Indian law, including any restrictions or requirements under the DPDP Act as they take effect.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-indigo-600" />
              6. Retention and Deletion
            </h2>
            <p>
              We retain personal data only as long as reasonably necessary for the purposes described here, subject to legal, security, and dispute-resolution requirements:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Account &amp; Workspace Data</strong>: Retained while active, or until an authorised deletion request or self-service account deletion is completed.</li>
              <li><strong>Reports &amp; Attachments</strong>: Retained according to the workspace lifecycle and project deletion settings.</li>
              <li><strong>Orphaned Developer Accounts</strong>: When a developer is removed from a project and has no remaining active workspaces, their Firebase Authentication record is purged.</li>
              <li><strong>Logs, Support &amp; Backups</strong>: Retained for limited operational, security, and legal periods until overwritten or expired.</li>
            </ul>
            <p>
              Where data must be retained after a deletion request for a lawful reason, its use is restricted to that purpose and deleted when retention is no longer necessary.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-indigo-600" />
              7. Your Choices and Rights
            </h2>
            <p>Depending on applicable law and commencement of relevant statutory provisions, you may have rights to:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Request information about personal data processed about you.</li>
              <li>Request correction or updating of inaccurate or incomplete data (or update profile details in dashboard settings).</li>
              <li>Request erasure or self-delete your account using dashboard controls.</li>
              <li>Withdraw consent where processing is based on consent.</li>
              <li>Raise a grievance or nominate another person to exercise rights where provided by law.</li>
            </ul>
            <p>
              To submit a privacy request, email{" "}
              <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a>. We may ask for reasonable verification before acting on a request. Where an agency controls the purpose of processing information submitted through its workspace, you may also need to contact that agency directly.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              8. Security, Data Breaches &amp; Children
            </h2>
            <p>
              We use reasonable technical and organisational safeguards (including HTTPS/TLS for data in transit, Firebase Authentication, workspace access controls, and managed cloud database security) to protect personal data. No online service can guarantee absolute security. If we become aware of a personal data breach, we will investigate, take reasonable steps to contain and mitigate it, preserve records, and provide notifications where and when required by applicable law.
            </p>
            <p>
              TrussQA is designed for professional and business use and is not intended for children. We do not knowingly collect personal data from individuals under 18. If you believe a child&apos;s data has been submitted without required authorisation, contact{" "}
              <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              9. AI-Assisted Features
            </h2>
            <p>
              If AI-assisted summaries or triage features are enabled in the future, information submitted to those features may be processed to generate requested outputs, which may be inaccurate and should be reviewed by a person. Before enabling any live AI feature, we will update this Policy with the specific AI provider, data-retention terms, and configuration options.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-600" />
              10. Contact, Grievances &amp; Changes
            </h2>
            <p>
              We may update this Policy as our practices or applicable laws evolve, and will publish revised versions with a new &quot;Last updated&quot; date (and provide notice or obtain fresh consent where required by law).
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1 text-slate-700">
              <div><strong>Privacy &amp; Grievance Contact:</strong> [NAME OR DESIGNATION]</div>
              <div><strong>Operator:</strong> TrussQA</div>
              <div><strong>Email:</strong> <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a></div>
              <div><strong>Postal Address:</strong> (Only Accepting Email, for requirment please mail us to share private address on Email)</div>
            </div>
            <p className="text-[11px] text-slate-400">
              We acknowledge and address grievances within the timelines required by applicable Indian law. Where any provision of this Policy conflicts with a mandatory legal requirement, the mandatory requirement will prevail.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}