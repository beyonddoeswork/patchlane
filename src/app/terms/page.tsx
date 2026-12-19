"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Shield, FileCheck, Users, Ban, Scale, AlertTriangle } from "lucide-react";

export default function TermsPage() {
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
            <Shield className="w-3.5 h-3.5" />
            <span>Terms of Service</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Terms of Service</h1>
          <p className="text-xs text-slate-500 mt-1">Last Updated: {lastUpdated}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm space-y-8 text-xs leading-relaxed text-slate-600">
          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-indigo-600" />
              1. Acceptance of Terms & Eligibility
            </h2>
            <p>
              These Terms of Service (&quot;Terms&quot;) constitute a legally binding agreement between you (&quot;User&quot;, &quot;Agency&quot;, or &quot;Client&quot;) and TrussQA (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;). By creating an account, accessing our platform, creating client workspaces, assigning developers, or submitting bug reports or approvals, you agree to be bound by these Terms, our{" "}
              <Link href="/eula" className="text-indigo-600 hover:underline font-medium">End User License Agreement (EULA)</Link>, and our{" "}
              <Link href="/privacy" className="text-indigo-600 hover:underline font-medium">Privacy Policy</Link>.
            </p>
            <p>
              You represent that you are at least 18 years old (or the age of majority in your jurisdiction) and have full authority to bind any agency, company, or organization on whose behalf you use TrussQA.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" />
              2. Accounts, Access Codes & Team Security
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Agency Responsibility</strong>: Agency owners are solely responsible for all activity occurring under their workspaces, including actions taken by invited developers, admins, or clients using shared project links and access codes.</li>
              <li><strong>Temporary Passwords & Credentials</strong>: Users provisioned with temporary passwords must change them upon initial login. TrussQA bears no liability for unauthorized access caused by weak passwords, leaked links, or compromised access codes.</li>
              <li><strong>Account & Workspace Deletion</strong>: Users may delete their accounts through the dashboard&apos;s account deletion control, which permanently deletes associated workspaces, tickets, and authentication records. Deletion is irreversible; TrussQA is not responsible for backing up or restoring deleted data.</li>
              <li><strong>Orphaned Credential Cleanup</strong>: When an agency manager removes a developer who has no other active workspace assignments on TrussQA, their authentication record may be automatically purged for data minimization.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Scale className="w-4 h-4 text-indigo-600" />
              3. Scope Sign-Offs, Quotes & Third-Party Disputes
            </h2>
            <p>
              TrussQA provides workflow tools for toggling tickets between &quot;Warranty Defect&quot; and &quot;Scope Expansion (Billable)&quot;, generating quote summaries, and recording SHA-256 verification audit hashes.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Not Legal, Tax, or Financial Advice</strong>: TrussQA does not provide legal, contractual, accounting, or tax advice. Agencies remain solely responsible for drafting enforceable client contracts, verifying tax/GST compliance, and collecting payments.</li>
              <li><strong>Not a Statutory E-Signature Service</strong>: Digital sign-off receipts and SHA-256 hashes are provided strictly as internal technical audit logs and workflow records. TrussQA does not guarantee that these records qualify as certified electronic signatures under the Information Technology Act, 2000 (India), the ESIGN Act (US), eIDAS (EU), or any other statutory framework.</li>
              <li><strong>Zero Involvement in Disputes</strong>: TrussQA is not a party to any agreement between an agency and its client. We hold zero liability for unpaid invoices, scope disputes, project delays, chargebacks, or defective software delivered by any agency.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-indigo-600" />
              4. Automated Diagnostics & AI-Assisted Features
            </h2>
            <p>
              When a client submits a report via a project link, TrussQA may auto-capture technical browser diagnostics (such as viewport size, OS, browser, and URL) solely to help developers reproduce issues. Where AI-assisted ticket summarization or triage features are used, outputs are generated probabilistically and may contain errors or omissions. Users must independently verify all AI-generated technical summaries, classifications, and recommendations before acting on them.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Ban className="w-4 h-4 text-indigo-600" />
              5. Prohibited Uses & Content Standards
            </h2>
            <p>You agree not to use TrussQA to:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Upload screenshots, files, or messages containing illegal content, CSAM, malware, hate speech, harassment, or defamatory material.</li>
              <li>Upload unredacted sensitive personal data, passwords, API keys, payment card numbers, Aadhaar/PAN/SSN/government IDs, or protected health records.</li>
              <li>Send unsolicited bulk emails (spam), phishing links, or abuse our SMTP/email notification pipelines.</li>
              <li>Reverse-engineer, scrape, overload, probe, or attempt unauthorized access to any part of TrussQA or another agency&apos;s workspace.</li>
            </ul>
            <p>
              We may immediately suspend or terminate any account or workspace that violates these Terms or poses a security or legal risk, without prior notice or liability.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              6. Intellectual Property & License to Host
            </h2>
            <p>
              <strong>Your Content</strong>: You retain ownership of all tickets, screenshots, files, and project data you submit. You represent that you have all necessary rights to upload such content and grant TrussQA a limited, worldwide, royalty-free license to host, store, transmit, and display your content solely to operate and maintain the service.
            </p>
            <p>
              <strong>Platform IP</strong>: All software, UI designs, code, branding, and the TrussQA wordmark are the exclusive property of TrussQA and protected by applicable intellectual property laws.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              7. Disclaimer of Warranties (&quot;AS IS&quot;)
            </h2>
            <p className="font-semibold text-slate-800 uppercase">
              TrussQA is provided &quot;AS IS&quot; and &quot;AS AVAILABLE&quot;, without warranties of any kind, whether express, implied, or statutory, including implied warranties of merchantability, fitness for a particular purpose, title, and non-infringement. We do not warrant that the service will be uninterrupted, error-free, secure, free of data loss, or that transactional emails sent via third-party SMTP providers will always be delivered without delay or spam filtering.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              8. Limitation of Liability
            </h2>
            <p className="font-semibold text-slate-800 uppercase">
              To the maximum extent permitted by applicable law, in no event shall TrussQA, its founders, developers, or affiliates be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, agency revenue, client goodwill, data loss, or business interruption, arising out of or relating to your use of the service.
            </p>
            <p>
              To the fullest extent permitted by law, TrussQA&apos;s total aggregate liability for all claims combined shall not exceed the greater of (a) the total fees you paid to TrussQA in the twelve (12) months preceding the claim, or (b) INR ₹1,000 (or USD $10 equivalent).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              9. Indemnification
            </h2>
            <p>
              You agree to defend, indemnify, and hold harmless TrussQA, its founders, and affiliates from and against any third-party claims, damages, liabilities, costs, and reasonable legal fees arising from: (a) your violation of these Terms or applicable law; (b) content, screenshots, or data uploaded to your workspaces; (c) any dispute between you and your clients, developers, or subcontractors; or (d) any infringement of third-party intellectual property or privacy rights.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              10. Third-Party Infrastructure, Force Majeure & Changes
            </h2>
            <p>
              TrussQA relies on third-party providers including Vercel, MongoDB Atlas, Google Cloud/Firebase, and SMTP relays. We are not liable for outages, delays, data loss, or failures caused by third-party providers, internet disruptions, cyberattacks, or events beyond our reasonable control (force majeure). We reserve the right to modify, suspend, discontinue, or introduce pricing tiers for any feature with reasonable notice where practicable.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              11. Governing Law, Dispute Resolution & Miscellaneous
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Governing Law & Jurisdiction</strong>: These Terms are governed by the laws of India. Any disputes not resolved informally within 30 days by emailing{" "}
                <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a>{" "}
                shall be subject to the exclusive jurisdiction of the competent courts in Jaipur, Rajasthan, India.
              </li>
              <li><strong>Severability</strong>: If any provision of these Terms is held unenforceable, the remaining provisions shall remain in full force and effect.</li>
              <li><strong>Entire Agreement</strong>: These Terms, together with the Privacy Policy and EULA, constitute the entire agreement between you and TrussQA regarding the service.</li>
            </ul>
          </section>

          <section className="border-t border-slate-100 pt-6">
            <p className="text-[11px] text-slate-400">
              For legal notices or questions regarding these Terms of Service, contact{" "}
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