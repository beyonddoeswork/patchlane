"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Database, Eye, Globe2, Trash2, Mail } from "lucide-react";

export default function PrivacyPage() {
  const lastUpdated = "December 19, 2026";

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
            <span>India DPDP Act &amp; IT Act Notice</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Privacy Policy</h1>
          <p className="text-xs text-slate-500 mt-1">Last Updated: {lastUpdated}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm space-y-8 text-xs leading-relaxed text-slate-600">
          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-600" />
              1. Personal Data We Collect
            </h2>
            <p>
              This Privacy Policy serves as our privacy notice under the <strong>Digital Personal Data Protection Act, 2023 (&quot;DPDP Act&quot;)</strong>, the <strong>DPDP Rules, 2025</strong>, and the <strong>Information Technology Act, 2000</strong>. TrussQA collects only the personal data necessary to operate its bug tracking, client triage, and scope sign-off service:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Account Credentials</strong>: Email addresses, display names, agency names, job titles, and avatar preferences stored in Firebase Authentication and MongoDB.</li>
              <li><strong>Auto-Captured Client Diagnostics</strong>: When a client opens a bug report URL (<code>/report/[slug]</code>), the browser captures screen resolution, window viewport dimensions, device operating system, language, and user-agent details strictly to assist developers in reproducing issues.</li>
              <li><strong>Bug Reports, Approvals &amp; Screenshots</strong>: Expected/actual behavior, page URLs, optional client contact details, screenshot attachments, and SHA-256 scope sign-off audit records (signer name, email, phone, and timestamp).</li>
              <li><strong>Project Team Messages</strong>: Internal workspace messages exchanged between assigned developers.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-600" />
              2. Purpose of Processing &amp; Consent
            </h2>
            <p>By creating an account or submitting a report/approval, you consent to our processing of your personal data for the following specified purposes:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>To provide, maintain, secure, and operate the TrussQA platform and client portals.</li>
              <li>To dispatch transactional emails via Google SMTP (invitations, password resets, removal notices, receipt confirmations, and scope approval receipts).</li>
              <li>To prevent unauthorized access, abuse, spam, and fraud, and to comply with lawful obligations under Indian law.</li>
            </ul>
            <p className="font-semibold text-slate-800">
              We never sell your personal data, agency project records, or client bug reports to third-party data brokers, marketers, or advertisers.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-indigo-600" />
              3. Self-Service Deletion, Withdrawal of Consent &amp; Retention
            </h2>
            <p>
              <strong>Withdrawal of Consent &amp; Self-Service Deletion</strong>: You may withdraw consent and permanently delete your account at any time directly inside your dashboard profile settings using the account deletion control. Deletion irreversibly removes associated MongoDB workspaces, projects, tickets, and your Firebase Authentication record.
            </p>
            <p>
              <strong>Orphaned Credential Cleanup</strong>: When an agency lead removes a developer from a project and the developer has no remaining project assignments on TrussQA, their Firebase Authentication record is automatically purged.
            </p>
            <p>
              We retain personal data only for as long as your workspace remains active or as required to comply with applicable Indian law, resolve disputes, or enforce our agreements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-indigo-600" />
              4. Your Rights Under Indian Law (DPDP Act) &amp; Global Frameworks
            </h2>
            <p>As a Data Principal, you have the following rights (subject to applicable statutory exemptions and phased enforcement timelines):</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Right to Access Information &amp; Portability</strong>: You may export project reports in machine-readable Markdown format directly from your dashboard using the &quot;Export Report&quot; tool, or email us for a summary of your account data.</li>
              <li><strong>Right to Correction &amp; Updating</strong>: You may update your display name and profile details inside your dashboard settings.</li>
              <li><strong>Right to Erasure</strong>: You may self-delete your account inside the dashboard or request manual erasure by emailing <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a> (please include your registered email address).</li>
              <li><strong>Right of Grievance Redressal</strong>: You may submit any privacy complaint to our Grievance Officer listed below before escalating any matter to the <strong>Data Protection Board of India</strong>.</li>
            </ul>
            <p>
              <strong>Children&apos;s Privacy</strong>: TrussQA is intended strictly for business and professional use by individuals aged 18 and above. We do not knowingly collect personal data from children under 18.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              5. Data Security, Breach Response &amp; Third-Party Processors
            </h2>
            <p>
              We implement reasonable security safeguards (HTTPS/TLS encryption in transit, managed cloud database encryption at rest, role-based workspace isolation, and Firebase Authentication) to protect personal data. In the event of a personal data breach affecting your account, we will notify affected users and the Data Protection Board of India in accordance with applicable statutory timelines.
            </p>
            <p>TrussQA uses the following third-party Data Processors to operate globally (data may be processed outside India in compliance with Section 16 of the DPDP Act):</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Vercel Inc.</strong>: Application hosting and serverless execution.</li>
              <li><strong>MongoDB Atlas</strong>: Managed cloud database storage.</li>
              <li><strong>Google Cloud Platform &amp; Firebase</strong>: Identity management and Google SMTP transactional email delivery.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-600" />
              6. Grievance Officer &amp; Privacy Contact
            </h2>
            <p>
              For questions about how your personal data is processed, consent withdrawal, rights requests, or privacy complaints, contact our designated Grievance Officer:
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1 text-slate-700">
              <div><strong>Designation:</strong> Grievance Officer / Privacy Contact, TrussQA</div>
              <div><strong>Email:</strong> <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a></div>
              <div><strong>Published Response Period:</strong> Acknowledged within 72 hours; resolved within 30 days of receipt (within the statutory ceiling under DPDP Rules, 2025).</div>
            </div>
          </section>

          <section className="border-t border-slate-100 pt-6">
            <p className="text-[11px] text-slate-400">
              We may update this Privacy Policy from time to time. Continued use of TrussQA after updates constitutes acceptance of the revised policy.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}