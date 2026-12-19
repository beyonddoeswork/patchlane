"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Database, Eye, Globe2, Trash2 } from "lucide-react";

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
            <span>GDPR, CCPA &amp; DPDP Compliant</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Privacy Policy</h1>
          <p className="text-xs text-slate-500 mt-1">Last Updated: {lastUpdated}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm space-y-8 text-xs leading-relaxed text-slate-600">
          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-600" />
              1. Information We Collect
            </h2>
            <p>TrussQA collects only the data necessary to operate its bug tracking, client triage, and scope sign-off service:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Account Credentials</strong>: Email addresses, display names, agency names, job titles, and avatar preferences stored in Firebase Authentication and MongoDB.</li>
              <li><strong>Silent Client Diagnostics (Auto-Captured)</strong>: When a client opens a bug report URL (<code>/report/[slug]</code>), the browser captures screen resolution, window viewport dimensions, device operating system, language, and user-agent details strictly to assist developers in reproducing issues.</li>
              <li><strong>Bug Reports, Approvals &amp; Screenshots</strong>: Expected behavior, actual behavior, page URLs, optional client contact details, screenshot attachments, and SHA-256 scope sign-off audit records (including signer name, contact info, and timestamp).</li>
              <li><strong>Project Team Messages</strong>: Internal workspace messages exchanged between assigned developers.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-600" />
              2. How We Use and Process Your Information
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>To provide, maintain, secure, and improve the TrussQA platform.</li>
              <li>To send automated transactional notification emails via Google SMTP (invitations, password resets, removal notices, receipt confirmations, and scope approval receipts).</li>
              <li>To prevent unauthorized access and enforce project-level access controls.</li>
            </ul>
            <p className="font-semibold text-slate-800">
              We never sell your personal data, agency project information, or client bug reports to third-party data brokers, marketers, or advertisers.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-indigo-600" />
              3. Account Deletion &amp; Data Retention
            </h2>
            <p>
              <strong>Self-Service Deletion</strong>: Users may permanently delete their account at any time directly inside their dashboard profile settings using the account deletion control. Confirming deletion irreversibly wipes associated MongoDB workspaces, projects, tickets, and your Firebase Authentication record.
            </p>
            <p>
              <strong>Orphaned Credential Cleanup</strong>: In compliance with data minimization principles, when an agency lead removes a developer from a project workspace and the developer has no remaining project assignments on the platform, TrussQA automatically purges their Firebase Authentication user record and login credentials.
            </p>
            <p>
              When a project is deleted by its owner, all linked ticket records, screenshots, and chat messages are permanently removed from MongoDB Atlas.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-indigo-600" />
              4. International Privacy Rights (GDPR, CCPA/CPRA, India DPDP Act)
            </h2>
            <p>Regardless of your geographic location, you hold the following rights regarding your personal data:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Right of Access &amp; Portability</strong>: You may export all project reports in machine-readable Markdown format at any time using the &quot;Export Report&quot; tool.</li>
              <li><strong>Right to Rectification</strong>: You can update your display name and profile details directly inside your profile settings.</li>
              <li><strong>Right to Erasure (&quot;Right to be Forgotten&quot;)</strong>: You may self-delete your account inside the dashboard settings, or request manual data erasure by emailing{" "}
                <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a>.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              5. Third-Party Sub-Processors
            </h2>
            <p>TrussQA relies on trusted cloud infrastructure providers to operate the service:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Vercel Inc.</strong>: Application hosting and edge serverless execution.</li>
              <li><strong>MongoDB Atlas</strong>: Database storage with encryption at rest and in transit.</li>
              <li><strong>Google Cloud Platform &amp; Firebase</strong>: Identity management and Google SMTP transactional email delivery.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              6. Changes to This Policy
            </h2>
            <p>
              We may update this Privacy Policy from time to time to reflect changes in our features, infrastructure, or legal obligations. The updated date at the top of this page indicates when the latest revisions took effect.
            </p>
          </section>

          <section className="border-t border-slate-100 pt-6">
            <p className="text-[11px] text-slate-400">
              For privacy requests or inquiries, reach out to{" "}
              <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">
                trussqa@gmail.com
              </a>.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}