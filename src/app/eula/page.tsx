"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldAlert, FileText, Lock, Scale, AlertOctagon } from "lucide-react";

export default function EULAPage() {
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
            <Scale className="w-3.5 h-3.5" />
            <span>End User License Agreement (India)</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">End User License Agreement (EULA)</h1>
          <p className="text-xs text-slate-500 mt-1">
            Last Updated: {lastUpdated} &bull; Effective Date: {effectiveDate} &bull; Website:{" "}
            <a href="https://trussqa.com" className="text-indigo-600 hover:underline">
              trussqa.com
            </a>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm space-y-8 text-xs leading-relaxed text-slate-600">
          <section className="bg-amber-50/60 border border-amber-200 rounded-xl p-4 text-amber-900">
            <div className="flex items-start gap-3">
              <AlertOctagon className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-xs font-bold uppercase tracking-wider mb-1">
                  1. Agreement and Acceptance
                </strong>
                <p className="text-[11px] leading-relaxed">
                  This End User License Agreement (&quot;EULA&quot;) governs your access to and use of the TrussQA software, website, application, client portals, and related features (&quot;Software&quot;), operated by <strong>[FULL LEGAL NAME OF OPERATOR]</strong> ([LEGAL STATUS AND ADDRESS, Jaipur, Rajasthan, India]). This EULA supplements the{" "}
                  <Link href="/terms" className="underline font-semibold">Terms of Service</Link> and{" "}
                  <Link href="/privacy" className="underline font-semibold">Privacy Policy</Link>. By accepting this EULA or using a feature that expressly requires acceptance, you agree to be bound by it. If you use the Software on behalf of an organisation, you represent that you have authority to bind that organisation.
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              2. Limited Licence
            </h2>
            <p>
              Subject to your compliance with this EULA and the Terms of Service, TrussQA grants you a limited, non-exclusive, non-transferable, and revocable licence to access and use the Software for your internal business or professional purposes, including creating and managing project workspaces, collecting client feedback, recording software issues, managing workflow approvals and project communications, exporting reports, and collaborating with authorised workspace members.
            </p>
            <p>
              This licence does not transfer ownership of the Software or any intellectual property rights to you. You may allow your authorised employees, contractors, and clients to interact with the Software through the access methods provided by TrussQA, subject to the Terms of Service and workspace permissions.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Lock className="w-4 h-4 text-indigo-600" />
              3. Licence Restrictions
            </h2>
            <p>Except where applicable law expressly permits otherwise, you must not:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Copy, modify, adapt, or create derivative works of the Software.</li>
              <li>Reverse-engineer, decompile, or disassemble the Software to derive source code.</li>
              <li>Sell, rent, lease, sublicense, or distribute the Software as a standalone product.</li>
              <li>Circumvent authentication, access codes, rate limits, or other security controls.</li>
              <li>Use unauthorised bots, crawlers, or scrapers to collect information from the Software.</li>
              <li>Interfere with the operation, availability, or security of the Software.</li>
              <li>Distribute malware, unlawful material, or content that infringes another person&apos;s rights.</li>
              <li>Access another user&apos;s workspace or data without authorisation.</li>
            </ul>
            <p>Nothing in this EULA restricts a right that cannot lawfully be restricted under applicable law.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              4. User Content, Data &amp; Intellectual Property
            </h2>
            <p>
              You retain ownership of the content and information you submit, and grant TrussQA the limited licence described in the Terms of Service to host, store, transmit, display, and process it to provide and secure the Software. You must ensure you have all necessary rights and permissions to submit User Content. Personal data processing is governed by the Privacy Policy and any applicable Data Processing Agreement.
            </p>
            <p>
              The Software—including its source code, design, interface, trademarks, logos, documentation, and underlying technology—is owned by or licensed to <strong>[FULL LEGAL NAME OF OPERATOR]</strong>. You must not remove or alter any proprietary notices or branding displayed in the Software.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              5. Third-Party Services &amp; AI-Assisted Functionality
            </h2>
            <p>
              The Software relies on third-party providers for hosting, authentication, storage, email delivery, and integrations, which have their own terms and availability conditions. Where AI-assisted features are made available, outputs may be probabilistic, incomplete, or inaccurate, must be independently reviewed before reliance, and do not constitute legal, accounting, tax, security, or professional advice.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              6. No Legal or Professional Advice
            </h2>
            <p>
              The Software is a workflow and communications tool and does not provide legal, tax, accounting, or professional advice. Issue labels, approval records, audit hashes, reports, and quote summaries do not independently determine contractual rights or obligations between an agency and its client. Agencies and their clients remain responsible for their own contracts, scope definitions, approvals, invoices, taxes, and disputes.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-indigo-600" />
              7. Disclaimer of Warranties
            </h2>
            <p>
              To the maximum extent permitted by applicable law, the Software is provided on an &quot;as available&quot; basis. We do not warrant uninterrupted, error-free operation, compatibility with every system, freedom from data loss or security incidents, or the accuracy of technical diagnostics, AI-generated outputs, email delivery, audit records, or workflow classifications.
            </p>
            <p>
              A SHA-256 hash or workflow receipt is a technical record. It is <strong>not</strong> a certified electronic or digital signature under Section 3A or Section 35 of the Information Technology Act, 2000 (nor under ESIGN/eIDAS), and is not by itself a guarantee of identity, consent, authenticity, or legal enforceability. Nothing in this EULA excludes a warranty or right that cannot lawfully be excluded.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              8. Limitation of Liability &amp; Indemnification
            </h2>
            <p>
              To the maximum extent permitted by applicable law, neither party will be liable to the other for indirect or consequential loss, loss of anticipated profits, loss of business opportunity, or loss of goodwill arising from this EULA.
            </p>
            <p>
              To the maximum extent permitted by applicable law, the aggregate liability of <strong>[FULL LEGAL NAME OF OPERATOR]</strong> arising out of or relating to this EULA will not exceed the greater of: (a) the fees paid by you to TrussQA for the Software during the twelve (12) months immediately preceding the event giving rise to the claim; or (b) <strong>INR 1,000</strong>. This limitation does not apply to liability that cannot lawfully be limited or excluded, including fraud or wilful misconduct.
            </p>
            <p>
              To the extent permitted by law, you agree to indemnify <strong>[FULL LEGAL NAME OF OPERATOR]</strong> against third-party claims, losses, and reasonable legal costs arising from your unlawful use of the Software, material breach of this EULA, infringing or unlawful User Content, failure to obtain permissions, or disputes with your clients, employees, or contractors. TrussQA will provide reasonably prompt notice and allow you to participate in the defence, and will not settle in a way that imposes liability or admission on you without your consent (not unreasonably withheld). You are not required to indemnify TrussQA for its own unlawful conduct.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              9. Suspension, Termination &amp; Force Majeure
            </h2>
            <p>
              You may stop using the Software and close your account in accordance with the Terms of Service. TrussQA may suspend or terminate your licence where reasonably necessary due to material breach, unlawful activity, security risk, fraud, or legal requirements, providing notice and a cure opportunity where reasonably practicable (or acting immediately for urgent risks). We are not liable for delays or outages caused by events beyond our reasonable control (force majeure).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              10. Governing Law, Disputes &amp; Relationship of Documents
            </h2>
            <p>
              This EULA is governed by the laws of India. Disputes not resolved in good faith within thirty (30) days of written notice may be referred to arbitration under the <strong>Arbitration and Conciliation Act, 1996</strong> (as amended). The parties will mutually agree on an independent sole arbitrator; failing agreement, the arbitrator will be appointed under Section 11 of the Act. The seat of arbitration will be <strong>Jaipur, Rajasthan, India</strong>, in English. Subject to arbitration and non-excludable jurisdiction, competent courts at Jaipur, Rajasthan have jurisdiction.
            </p>
            <p>
              This EULA must be read together with the Terms of Service and Privacy Policy. If there is a conflict, a signed DPA prevails for data-processing matters, a signed order form prevails for commercial terms, and otherwise this EULA governs the limited software licence. If any provision is unenforceable, the rest remains effective, and failure to enforce a provision is not a waiver.
            </p>
          </section>

          <section className="border-t border-slate-100 pt-6 space-y-1 text-[11px] text-slate-500">
            <div><strong>Service:</strong> TrussQA</div>
            <div><strong>Operator:</strong> [FULL LEGAL NAME OF OPERATOR]</div>
            <div><strong>Email:</strong> <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a></div>
            <div><strong>Address:</strong> [FULL POSTAL ADDRESS, Jaipur, Rajasthan, India]</div>
            <div><strong>Website:</strong> <a href="https://trussqa.com" className="text-indigo-600 hover:underline">https://trussqa.com</a></div>
          </section>
        </div>
      </main>
    </div>
  );
}