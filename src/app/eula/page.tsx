"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldAlert, FileText, Lock, Scale, AlertOctagon } from "lucide-react";

export default function EULAPage() {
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
            <Scale className="w-3.5 h-3.5" />
            <span>End User License Agreement (India)</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">End User License Agreement (EULA)</h1>
          <p className="text-xs text-slate-500 mt-1">Last Updated: {lastUpdated}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm space-y-8 text-xs leading-relaxed text-slate-600">
          <section className="bg-amber-50/60 border border-amber-200 rounded-xl p-4 text-amber-900">
            <div className="flex items-start gap-3">
              <AlertOctagon className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Important Notice — Read Carefully Before Using TrussQA
                </strong>
                <p className="text-[11px] leading-relaxed">
                  By accessing, creating an account, signing in, submitting a bug report, or using TrussQA at{" "}
                  <span className="font-mono">trussqa.vercel.app</span> (and associated subdomains or deployments), you confirm that you have read, understood, and agreed to be legally bound by this EULA, our{" "}
                  <Link href="/terms" className="underline font-semibold">Terms of Service</Link>, and our{" "}
                  <Link href="/privacy" className="underline font-semibold">Privacy Policy</Link>. This Agreement constitutes an electronic contract under the <strong>Information Technology Act, 2000</strong> and the <strong>Indian Contract Act, 1872</strong>.
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              1. Grant of Limited License
            </h2>
            <p>
              Subject to your compliance with this Agreement, TrussQA grants you a revocable, non-exclusive, non-transferable,
              non-sublicensable, limited license to access and use the TrussQA web application solely for tracking software issues,
              managing client feedback, logging workflow approvals, and collaborating with assigned agency developers.
            </p>
            <p>
              This is a license grant, not a transfer of title. TrussQA retains complete, exclusive ownership of all intellectual property rights, source code, designs, algorithms, trademarks, and documentation.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Lock className="w-4 h-4 text-indigo-600" />
              2. License Restrictions
            </h2>
            <p>You agree not to, and will not permit any third party to:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Decompile, reverse-engineer, disassemble, or attempt to derive the source code of TrussQA.</li>
              <li>Rent, lease, lend, resell, distribute, sublicense, or commercially exploit access without prior written approval.</li>
              <li>Circumvent, disable, or tamper with security controls, API rate limits, access codes, or Firebase authentication.</li>
              <li>Use bots, crawlers, or scrapers to harvest data from any workspace or client report endpoint.</li>
              <li>Transmit malware, unlawful content, or unredacted sensitive personal data (passwords, API keys, payment card numbers, Aadhaar/PAN/government IDs) through tickets, attachments, or chat.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-indigo-600" />
              3. Disclaimer of Warranties (&quot;AS-IS&quot; &amp; &quot;AS-AVAILABLE&quot;)
            </h2>
            <p className="font-semibold text-slate-800 uppercase">
              To the maximum extent permitted under Indian law, TrussQA provides the software, client portals, diagnostics, AI-assisted features, and email notifications strictly on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis, with all faults and without warranty of any kind.
            </p>
            <p>
              TrussQA disclaims all express, implied, and statutory warranties, including merchantability, fitness for a particular purpose, accuracy of client diagnostics or AI-generated outputs, system uptime, and non-infringement. TrussQA makes no guarantee that SHA-256 audit hashes qualify as certified statutory e-signatures under the Information Technology Act, 2000, or that third-party SMTP emails will bypass spam filters.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Scale className="w-4 h-4 text-indigo-600" />
              4. Limitation of Liability &amp; Damages Cap
            </h2>
            <p className="font-semibold text-slate-800 uppercase">
              To the maximum extent permitted by applicable law, TrussQA, its founders, contractors, and suppliers shall not be liable for any indirect, incidental, consequential, special, punitive, or exemplary damages (including loss of agency profits, business interruption, loss of client contracts, or data loss), even if advised of the possibility of such damages.
            </p>
            <p>
              In all events, TrussQA&apos;s total aggregate liability arising out of or relating to this Agreement shall be strictly limited to the greater of: (i) the total fees actually paid by you to TrussQA in the twelve (12) months preceding the claim, or (ii) <strong>INR ₹1,000</strong> (or USD $10.00 equivalent).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              5. Third-Party Dispute Disclaimer
            </h2>
            <p>
              TrussQA is solely a communications and workflow tool and is not a party to any contract, scope statement, warranty clause, or milestone agreement between an agency and its clients. TrussQA bears zero liability for fee disputes, refunds, litigation, or non-payment arising from ticket classifications (Warranty Defect vs. Billable Scope Expansion).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              6. Indemnification
            </h2>
            <p>
              You agree to defend, indemnify, and hold harmless TrussQA and its founders, agents, and licensors from any claims, liabilities, damages, penalties, losses, and reasonable legal fees arising out of: (a) your breach of this EULA or applicable Indian law; (b) content or screenshots uploaded to your workspaces; or (c) disputes between you and your clients or contractors.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              7. Governing Law, Arbitration &amp; Jurisdiction
            </h2>
            <p>
              This Agreement is governed by the laws of the <strong>Republic of India</strong>. Any dispute not resolved amicably within 30 days by emailing{" "}
              <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a>{" "}
              shall be settled by binding individual arbitration by a sole arbitrator under the <strong>Arbitration and Conciliation Act, 1996</strong> (as amended). The seat and venue of arbitration shall be <strong>Jaipur, Rajasthan, India</strong>, in English. Subject to arbitration, competent courts in Jaipur, Rajasthan, India shall have exclusive jurisdiction.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              8. Termination &amp; Severability
            </h2>
            <p>
              You may terminate this Agreement at any time by permanently deleting your account from your dashboard settings. TrussQA may terminate your license immediately without notice if you violate any provision of this Agreement. If any provision is held unenforceable, the remaining provisions shall remain in full force and effect.
            </p>
          </section>

          <section className="border-t border-slate-100 pt-6">
            <p className="text-[11px] text-slate-400">
              For legal inquiries regarding this End User License Agreement, contact:{" "}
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