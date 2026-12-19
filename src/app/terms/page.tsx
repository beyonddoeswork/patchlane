"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Shield, FileCheck, Users, Ban, Scale, AlertTriangle, Mail } from "lucide-react";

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
            <span>Terms of Service (India)</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Terms of Service</h1>
          <p className="text-xs text-slate-500 mt-1">Last Updated: {lastUpdated}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm space-y-8 text-xs leading-relaxed text-slate-600">
          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-indigo-600" />
              1. Acceptance of Terms &amp; Competency to Contract
            </h2>
            <p>
              These Terms of Service (&quot;Terms&quot;) form a legally binding electronic record under the{" "}
              <strong>Information Technology Act, 2000</strong> and the <strong>Indian Contract Act, 1872</strong> between you (&quot;User&quot;, &quot;Agency&quot;, or &quot;Client&quot;) and TrussQA (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;). By creating an account, signing in, accessing any workspace, submitting bug reports, or approving scope items, you agree to be bound by these Terms, our{" "}
              <Link href="/eula" className="text-indigo-600 hover:underline font-medium">End User License Agreement (EULA)</Link>, and our{" "}
              <Link href="/privacy" className="text-indigo-600 hover:underline font-medium">Privacy Policy</Link>.
            </p>
            <p>
              You represent and warrant that you are competent to contract under Section 11 of the Indian Contract Act, 1872 (at least 18 years of age and of sound mind) and have full authority to bind any agency, company, or organization on whose behalf you use TrussQA.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" />
              2. Accounts, Access Codes &amp; Agency Responsibility
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Authorized Agency Leads</strong>: Agency owners are solely responsible for all activity occurring under their workspaces, including actions taken by invited developers, admins, or clients using shared project links and access codes.</li>
              <li><strong>Temporary Passwords &amp; Credentials</strong>: Provisioned developers must change temporary passwords upon first login. TrussQA bears no liability for unauthorized access caused by leaked links, weak passwords, or compromised access codes.</li>
              <li><strong>Irreversible Self-Service Deletion</strong>: Users may delete their accounts directly inside dashboard profile settings. Deletion permanently wipes associated MongoDB workspaces, projects, tickets, and Firebase Authentication records. TrussQA has no obligation to retain or restore deleted data.</li>
              <li><strong>Orphaned Credential Cleanup</strong>: When an agency manager removes a developer who has no other active workspace assignments on TrussQA, their authentication record may be automatically purged for data minimization.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Scale className="w-4 h-4 text-indigo-600" />
              3. Scope Sign-Offs, Quotes &amp; Non-Statutory E-Signature Notice
            </h2>
            <p>
              TrussQA provides workflow tools for categorizing tickets as &quot;Warranty Defect&quot; or &quot;Scope Expansion (Billable)&quot;, sending quote summaries, and generating SHA-256 verification audit hashes.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Not Legal, Tax, or GST Advice</strong>: TrussQA does not provide legal, accounting, contractual, or GST/tax advice. Agencies remain solely responsible for drafting enforceable client contracts, issuing compliant invoices, and collecting payments.</li>
              <li><strong>SHA-256 Audit Hashes Are Not Certified Digital Signatures</strong>: Digital sign-off receipts and SHA-256 hashes are provided strictly as internal technical audit logs. They are <strong>not</strong> certified electronic or digital signatures issued by a Certifying Authority under Section 3A / Section 35 of the Information Technology Act, 2000, nor under ESIGN/eIDAS.</li>
              <li><strong>No Involvement in Agency-Client Disputes</strong>: TrussQA is solely a software workflow tool and is not a party to any contract between an agency and its client. We hold zero liability for unpaid invoices, scope creep disputes, project delays, chargebacks, or defective software delivered by any agency.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-indigo-600" />
              4. Client Diagnostics &amp; AI-Assisted Features
            </h2>
            <p>
              When a client submits a report via a project link, TrussQA may auto-capture browser diagnostics (viewport dimensions, OS, browser, and URL) solely to help developers reproduce issues. Where AI-assisted ticket summarization or triage features are enabled, outputs are probabilistic and may contain inaccuracies. Users must independently verify all AI-generated summaries, technical steps, and scope classifications before relying on them.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Ban className="w-4 h-4 text-indigo-600" />
              5. Intermediary Role, Prohibited Content &amp; Takedown
            </h2>
            <p>
              To the extent users upload screenshots, messages, or ticket content, TrussQA acts as an intermediary within the meaning of <strong>Section 2(1)(w)</strong> and <strong>Section 79</strong> of the Information Technology Act, 2000, and complies with the <strong>Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021</strong>. You agree not to host, upload, transmit, or share any content that:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Violates any law in force in India, infringes intellectual property, or threatens the unity, integrity, defence, security, or sovereignty of India.</li>
              <li>Contains obscene, defamatory, harassing, hateful, or child sexual abuse material (CSAM), or spreads malware, viruses, or malicious scripts.</li>
              <li>Contains unredacted sensitive personal data, passwords, API keys, payment card numbers, Aadhaar, PAN, passport, or other government IDs.</li>
              <li>Sends unsolicited bulk emails (spam), phishing links, or abuses our SMTP notification pipelines.</li>
              <li>Attempts to scrape, probe, overload, reverse-engineer, or gain unauthorized access to any TrussQA system or another agency&apos;s workspace.</li>
            </ul>
            <p>
              We reserve the right to immediately remove non-compliant content and suspend or terminate any workspace or account without prior notice, liability, or refund.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              6. Intellectual Property &amp; License to Host
            </h2>
            <p>
              <strong>Your Content</strong>: You retain ownership of all tickets, screenshots, files, and project data you upload. You represent that you hold all necessary rights to upload such content and grant TrussQA a limited, worldwide, royalty-free license to host, store, transmit, and display your content solely to operate and maintain the service.
            </p>
            <p>
              <strong>Platform IP</strong>: All software, UI designs, source code, branding, and the TrussQA wordmark are the exclusive property of TrussQA.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              7. Disclaimer of Warranties (&quot;AS IS&quot;)
            </h2>
            <p className="font-semibold text-slate-800 uppercase">
              To the maximum extent permitted under Indian law, TrussQA is provided &quot;AS IS&quot; and &quot;AS AVAILABLE&quot;, without warranties of any kind, express, implied, or statutory, including merchantability, fitness for a particular purpose, title, and non-infringement. We do not warrant uninterrupted uptime, error-free operation, zero data loss, or guaranteed delivery of transactional emails through third-party SMTP relays.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              8. Limitation of Liability &amp; Indemnity
            </h2>
            <p className="font-semibold text-slate-800 uppercase">
              To the fullest extent permitted by applicable law, in no event shall TrussQA, its founders, developers, or affiliates be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, agency revenue, client goodwill, data loss, or business interruption.
            </p>
            <p>
              Our total aggregate liability for all claims arising out of or relating to the service shall not exceed the greater of: (a) the total fees actually paid by you to TrussQA during the twelve (12) months preceding the claim, or (b) <strong>INR ₹1,000</strong> (or USD $10 equivalent).
            </p>
            <p>
              You agree to defend, indemnify, and hold harmless TrussQA, its founders, and affiliates from any third-party claims, damages, liabilities, penalties, and reasonable legal fees arising from: (a) your breach of these Terms or any Indian law; (b) content or screenshots uploaded to your workspaces; (c) disputes between you and your clients or contractors; or (d) any intellectual property or privacy infringement.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              9. Third-Party Infrastructure, Force Majeure &amp; Modifications
            </h2>
            <p>
              TrussQA relies on third-party infrastructure including Vercel, MongoDB Atlas, Google Cloud/Firebase, and SMTP email providers. We are not liable for outages, delays, data loss, or security incidents caused by third-party providers, internet disruptions, cyberattacks, or force majeure events. We may modify, suspend, discontinue, or introduce paid tiers for any feature upon reasonable notice.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              10. Governing Law, Arbitration &amp; Jurisdiction
            </h2>
            <p>
              These Terms are governed by the laws of the <strong>Republic of India</strong>. If any dispute is not resolved amicably within 30 days of written notice to{" "}
              <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a>, it shall be referred to binding arbitration by a sole arbitrator appointed in accordance with the <strong>Arbitration and Conciliation Act, 1996</strong> (as amended). The seat and venue of arbitration shall be <strong>Jaipur, Rajasthan, India</strong>, and the language shall be English. Subject to arbitration, courts in Jaipur, Rajasthan, India shall have exclusive jurisdiction.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-600" />
              11. Grievance Officer (IT Rules, 2021)
            </h2>
            <p>
              In accordance with the Information Technology Act, 2000 and the Rules made thereunder, grievances or takedown requests regarding content on TrussQA may be submitted to:
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1 text-slate-700">
              <div><strong>Designation:</strong> Grievance Officer, TrussQA</div>
              <div><strong>Email:</strong> <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a></div>
              <div><strong>Response Timeline:</strong> Acknowledged within 72 hours and addressed within 15 days of receipt (or as required by applicable law).</div>
            </div>
          </section>

          <section className="border-t border-slate-100 pt-6">
            <p className="text-[11px] text-slate-400">
              If any provision of these Terms is held unenforceable, the remaining provisions remain in full force. Entire agreement consists of these Terms, our Privacy Policy, and our EULA.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}