"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Shield, FileCheck, Users, Ban, Scale, AlertTriangle, Mail } from "lucide-react";

export default function TermsPage() {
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
            <Shield className="w-3.5 h-3.5" />
            <span>Terms of Service (India)</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Terms of Service</h1>
          <p className="text-xs text-slate-500 mt-1">
            Last Updated: {lastUpdated} &bull; Effective Date: {effectiveDate} &bull; Website:{" "}
            <a href="https://trussqa.vercel.app" className="text-indigo-600 hover:underline">
              https://trussqa.vercel.app
            </a>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm space-y-8 text-xs leading-relaxed text-slate-600">
          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-indigo-600" />
              1. About these Terms
            </h2>
            <p>
              These Terms of Service (&quot;Terms&quot;) govern access to and use of the TrussQA website, application, client portals, and related services (&quot;Service&quot;).
            </p>
            <p>
              The Service is operated by <strong>TrussQA</strong>, [an individual / sole proprietor / company incorporated under the laws of India, with its registered or principal place of business at (Only Accepting Email, for requirment please mail us to share private address on Email)] (&quot;TrussQA&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;).
            </p>
            <p>
              These Terms form an electronic contract between the operator and the person or organisation accepting them. Electronic records and contracts are recognised under applicable Indian law, including the <strong>Information Technology Act, 2000</strong> and the <strong>Indian Contract Act, 1872</strong>.
            </p>
            <p>
              By creating an account, accepting these Terms, or using a feature that expressly requires acceptance, you agree to these Terms, the{" "}
              <Link href="/privacy" className="text-indigo-600 hover:underline font-medium">Privacy Policy</Link>, and, where applicable, the{" "}
              <Link href="/eula" className="text-indigo-600 hover:underline font-medium">End User License Agreement (&quot;EULA&quot;)</Link>. If you do not agree, do not use the Service.
            </p>
            <p>
              If you use TrussQA on behalf of an agency, company, or other organisation, you represent that you have authority to accept these Terms for that organisation. In that case, &quot;you&quot; includes that organisation.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              2. Eligibility and Authority
            </h2>
            <p>
              You must be legally competent to enter into a contract under applicable law. Under Section 11 of the Indian Contract Act, 1872, this requires that you have attained the age of majority (18 years), are of sound mind for the purpose of contracting, and are not otherwise disqualified by law.
            </p>
            <p>
              The Service is intended for professional and business use. You must not create an account or accept these Terms on behalf of an organisation unless you have authority to do so. Persons submitting information through a client portal must also comply with the instructions and notices displayed on that portal.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" />
              3. Accounts and Workspace Access
            </h2>
            <p>You are responsible for:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Providing accurate and current account information.</li>
              <li>Keeping your login credentials, passwords, project links, and access codes confidential.</li>
              <li>Restricting access to your devices and accounts.</li>
              <li>Promptly notifying us at <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a> if you suspect unauthorised access.</li>
              <li>Ensuring that people invited to your workspace are authorised to access its information.</li>
            </ul>
            <p>
              Agency owners and workspace administrators are responsible for managing invitations, permissions, and access to their workspaces, and for removing access when a developer, contractor, or client no longer needs it. If TrussQA provides temporary passwords, you must change them upon initial login and must not share credentials or access codes through public channels.
            </p>
            <p>
              You are responsible for activity carried out using your account or credentials to the extent caused by your acts, omissions, failure to safeguard credentials, or failure to revoke access. This does not exclude responsibility that cannot lawfully be excluded, including responsibility for our own acts or failures.
            </p>

            <h3 className="text-xs font-bold text-slate-800 pt-2">3.1 Project Links and Access Codes</h3>
            <p>
              Client portals may require a project link and a separate access code. You must share these only with intended recipients through reasonably secure channels. An access code is an access-control measure, not an absolute guarantee against unauthorised access. We may disable, rotate, or replace links and codes where reasonably necessary for security.
            </p>

            <h3 className="text-xs font-bold text-slate-800 pt-2">3.2 Account Removal, Orphaned Credentials, and Deletion</h3>
            <p>
              Removing a user from a workspace, deleting a project, deleting a workspace, and deleting a personal account are distinct actions with different effects. Before confirming a deletion, review the description shown in the Service.
            </p>
            <p>
              When an agency lead removes a developer from a project and that developer has no other active workspace assignments on TrussQA, their authentication record may be automatically purged for data minimization.
            </p>
            <p>
              We process deletion requests in accordance with our Privacy Policy and applicable law. Some information may remain for a limited period in backups, security logs, or records retained where required or permitted by law, to resolve disputes, or to establish, exercise, or defend legal claims. Deleting an individual account does not necessarily delete a workspace or records owned by an agency; workspace owners should transfer ownership or export records before deleting an account.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              4. Use of the Service
            </h2>
            <p>TrussQA provides software tools that may include:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Project and client feedback portals.</li>
              <li>Bug and issue reporting with expected-versus-actual behaviour fields.</li>
              <li>Technical and browser diagnostics.</li>
              <li>Screenshot and file attachments.</li>
              <li>Issue categorisation, including &quot;Warranty Defect&quot; and &quot;Scope Expansion&quot;.</li>
              <li>Workflow approvals, SHA-256 audit records, and report exports.</li>
              <li>Email notifications, integrations, and AI-assisted summaries or triage (where enabled).</li>
            </ul>
            <p>
              Features may change over time. We may add, modify, restrict, or discontinue features, subject to applicable law and any specific paid-service commitments. You are responsible for deciding whether the Service is suitable for your workflow and for reviewing information generated or stored through it.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Scale className="w-4 h-4 text-indigo-600" />
              5. Client Reports, Scope Classifications, and Approvals
            </h2>
            <p>
              TrussQA is a workflow and record-keeping tool. It does not determine whether a reported issue is legally a defect, whether work is included in a contract, whether a client owes an additional fee, or whether a milestone has been legally accepted. Labels such as &quot;Warranty Defect&quot; and &quot;Scope Expansion&quot; are user-selected workflow categories and do not independently amend an agency-client contract or create a payment obligation.
            </p>
            <p>Agencies remain solely responsible for:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Defining project scope, warranties, milestones, and change-request procedures in their own contracts.</li>
              <li>Reviewing reports, classifications, and obtaining any approval required under their client agreement.</li>
              <li>Preparing legally compliant quotations, invoices, and tax documents, and determining whether GST or other taxes apply.</li>
              <li>Resolving disputes with their clients.</li>
            </ul>
            <p>
              A timestamp, exported report, approval record, or SHA-256 hash may help preserve evidence of a workflow event or detect later alteration of data. It is <strong>not</strong> a certified electronic or digital signature issued by a Certifying Authority under Section 3A or Section 35 of the Information Technology Act, 2000 (nor under ESIGN/eIDAS), and is not by itself a guarantee of identity, consent, authenticity, or legal enforceability. TrussQA is not a party to contracts between agencies and their clients and does not adjudicate disputes between them.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              6. User Content and Your Permissions
            </h2>
            <p>
              &quot;User Content&quot; means information submitted to or stored through the Service, including project details, tickets, messages, screenshots, attachments, approvals, and other material. As between you and TrussQA, you retain your rights in User Content and are responsible for ensuring you have the necessary rights, permissions, and lawful basis to submit it.
            </p>
            <p>
              You grant TrussQA a non-exclusive, worldwide, royalty-free licence to host, store, reproduce, transmit, display, and process User Content only as reasonably necessary to provide, secure, maintain, support, and improve the Service, comply with law, and carry out instructions given by the relevant workspace customer. This licence ends when the relevant content is deleted, except to the extent continued retention is necessary for backups, security, legal compliance, or the establishment, exercise, or defence of legal claims.
            </p>
            <p>
              Do not upload passwords, private cryptographic keys, API secrets, full payment-card details, Aadhaar numbers, PAN numbers, passport details, or other government identity numbers unless a specific feature expressly requires them and the submission is lawful and appropriately protected. As a general rule, redact such information before uploading screenshots or attachments.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Ban className="w-4 h-4 text-indigo-600" />
              7. Intermediary Role and Prohibited Use
            </h2>
            <p>
              To the extent users upload screenshots, messages, or ticket content, TrussQA acts as an intermediary within the meaning of <strong>Section 2(1)(w)</strong> and <strong>Section 79</strong> of the Information Technology Act, 2000, and complies with applicable provisions of the <strong>Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021</strong>. You must not use the Service to:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Violate applicable law or another person&apos;s rights, or threaten the unity, integrity, defence, security, or sovereignty of India.</li>
              <li>Upload unlawful, infringing, defamatory, threatening, harassing, or malicious content, or child sexual abuse material.</li>
              <li>Distribute malware, malicious scripts, phishing links, or spam, or abuse our SMTP notification pipelines.</li>
              <li>Attempt unauthorised access to accounts, projects, systems, or data, or circumvent authentication, access codes, or rate limits.</li>
              <li>Probe, scan, overload, disrupt, or scrape the Service through unauthorised automated means without our written permission.</li>
              <li>Reverse-engineer or attempt to derive source code except to the extent such restriction is prohibited by applicable law.</li>
              <li>Misrepresent your identity or authority.</li>
            </ul>
            <p>
              We may investigate suspected misuse, remove non-compliant content, and take proportionate steps (including suspension or termination) to protect users, the Service, and third parties.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              8. Privacy and Data Processing
            </h2>
            <p>
              Our collection and use of personal data are described in the{" "}
              <Link href="/privacy" className="text-indigo-600 hover:underline font-medium">Privacy Policy</Link>, which forms part of these Terms. If you are an agency or organisation submitting personal data about clients, employees, or others, you are responsible for ensuring you are authorised to provide that data and have given required notices or obtained required permissions.
            </p>
            <p>
              Where TrussQA processes personal data on your behalf, the parties may execute a separate Data Processing Agreement (&quot;DPA&quot;), which will prevail for data-processing obligations in the event of a conflict with these Terms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              9. Third-Party Services and Integrations
            </h2>
            <p>
              The Service may rely on third-party providers for hosting, authentication, databases, storage, email delivery, analytics, or integrations. These providers have their own terms, privacy policies, availability, and technical limitations. We are not responsible for independent third-party services outside our control, though this does not exclude responsibility for our own obligations in selecting, configuring, or managing providers where applicable law requires us to exercise care.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              10. Fees, Paid Features, and Taxes
            </h2>
            <p>
              Any applicable fees, billing periods, renewal terms, usage limits, cancellation rights, and refund terms will be disclosed before you purchase a paid plan. Unless expressly stated otherwise, taxes (including GST where applicable) will be charged in accordance with applicable law and shown on the relevant invoice or receipt. We will not treat a free plan as a paid subscription without your affirmative purchase or legally valid authorisation.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              11. Intellectual Property
            </h2>
            <p>
              The Service, including its software, source code, visual design, interface, branding, documentation, and underlying technology, is owned by or licensed to <strong>TrussQA</strong> and protected by applicable intellectual property laws. Except for the limited right to use the Service under the EULA, no ownership rights are transferred to you.
            </p>
            <p>
              You must not use TrussQA&apos;s name, logo, or branding to suggest endorsement, partnership, or affiliation without prior written permission. Suggestions or feedback submitted about the Service may be used to improve the Service without payment or restriction, provided this does not transfer ownership of your User Content or confidential information.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              12. Availability, Maintenance, and Force Majeure
            </h2>
            <p>
              We use reasonable efforts to maintain the Service, but do not promise uninterrupted, error-free, or universal compatibility. We may temporarily suspend access for maintenance, security, legal compliance, provider outages, cyberattacks, or events beyond our reasonable control (force majeure). Where reasonably practicable, we will provide notice of planned material interruptions. You should maintain independent copies of critical business and contractual records.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              13. Suspension and Termination
            </h2>
            <p>
              You may stop using the Service and close your account through available account controls or by contacting{" "}
              <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a>. We may suspend or restrict access where reasonably necessary if you materially breach these Terms, create a security risk, leave fees unpaid after notice and cure period, trigger a legal requirement, or where we reasonably suspect fraud, abuse, or unauthorised access.
            </p>
            <p>
              Where reasonably practicable, we will give notice and an opportunity to remedy a breach before termination, except for urgent security risks, unlawful activity, or risk of harm. Post-termination data handling follows the Privacy Policy, any applicable DPA, and applicable law.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-indigo-600" />
              14. Disclaimers
            </h2>
            <p>To the maximum extent permitted by applicable law, the Service is provided on an &quot;as available&quot; basis. We do not warrant that:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>The Service will be uninterrupted or free of errors.</li>
              <li>Every diagnostic will be accurate or complete.</li>
              <li>Every email will be delivered or avoid spam filters.</li>
              <li>AI-generated summaries or classifications (where enabled) will be accurate.</li>
              <li>A workflow record or hash will constitute a legally binding signature or conclusive evidence.</li>
              <li>The Service will prevent every security incident or data loss.</li>
            </ul>
            <p>Nothing in these Terms excludes a warranty, right, or remedy that cannot lawfully be excluded.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              15. Limitation of Liability
            </h2>
            <p>
              To the maximum extent permitted by applicable law, neither party will be liable to the other for indirect or consequential loss, loss of anticipated profits, loss of business opportunity, or loss of goodwill arising from these Terms.
            </p>
            <p>
              To the maximum extent permitted by applicable law, the aggregate liability of <strong>TrussQA</strong> arising out of or relating to the Service will not exceed the greater of: (a) the fees paid by you to TrussQA for the Service during the twelve (12) months immediately preceding the event giving rise to the claim; or (b) <strong>INR 1,000</strong>.
            </p>
            <p>
              This limitation does not apply to liability that cannot lawfully be limited or excluded, including liability for fraud or wilful misconduct.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              16. Indemnity
            </h2>
            <p>
              To the extent permitted by law, you agree to indemnify <strong>TrussQA</strong> against third-party claims, losses, and reasonable legal costs to the extent arising from: (a) your unlawful use of the Service; (b) your material breach of these Terms; (c) User Content you submit that infringes another person&apos;s rights or violates applicable law; (d) your failure to obtain necessary permissions or provide required notices for personal data you submit; or (e) a dispute between you and your own client, contractor, or employee.
            </p>
            <p>
              We will give you reasonably prompt notice of a claim, allow you to participate in its defence, and not agree to a settlement imposing liability or an admission on you without your consent (not to be unreasonably withheld). This clause does not require you to indemnify us for our own unlawful conduct or liability that cannot lawfully be transferred.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-600" />
              17. Grievances and Complaints
            </h2>
            <p>
              For complaints relating to the Service, account access, User Content, or privacy, contact:
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1 text-slate-700">
              <div><strong>Grievance Officer / Contact:</strong> [NAME OR DESIGNATION]</div>
              <div><strong>Operator:</strong> TrussQA</div>
              <div><strong>Email:</strong> <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a></div>
              <div><strong>Postal Address:</strong> (Only Accepting Email, for requirment please mail us to share private address on Email)</div>
            </div>
            <p>
              We will acknowledge and address complaints within the timelines required by applicable law. Where the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 apply, we follow the applicable grievance and takedown requirements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              18. Governing Law and Dispute Resolution
            </h2>
            <p>
              These Terms are governed by the laws of India. The parties will first attempt to resolve a dispute through good-faith discussions after written notice describing the dispute is sent to the other party. If unresolved within thirty (30) days, either party may refer the dispute to arbitration under the <strong>Arbitration and Conciliation Act, 1996</strong> (as amended).
            </p>
            <p>
              The parties will attempt to mutually agree on an independent sole arbitrator; failing agreement, the arbitrator will be appointed in accordance with Section 11 of the Arbitration and Conciliation Act, 1996. No party has the unilateral right to appoint the sole arbitrator. The seat of arbitration will be <strong>Jaipur, Rajasthan, India</strong>, conducted in English. Either party may seek interim relief from a competent court where permitted by law.
            </p>
            <p>
              Subject to the arbitration agreement and jurisdiction that cannot lawfully be excluded, the competent courts at Jaipur, Rajasthan will have jurisdiction over applications and proceedings arising from the arbitration and these Terms. Nothing in this clause prevents any person from exercising a statutory right or remedy that cannot lawfully be waived.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              19. Changes to These Terms &amp; General Provisions
            </h2>
            <p>
              We may update these Terms to reflect changes in the Service, law, or business operations by publishing the revised version with an updated &quot;Last updated&quot; date. If a change materially affects your rights or obligations, we will take reasonable steps to notify you before it takes effect, and where applicable law requires fresh consent, we will obtain it.
            </p>
            <p>
              If any provision is held invalid or unenforceable, the remaining provisions continue to apply to the extent legally permitted. Failure to enforce a provision is not a waiver of our right to enforce it later. These Terms, the Privacy Policy, the EULA, and any applicable DPA or order form constitute the entire agreement between the parties (with a signed DPA prevailing on data processing, and a signed order form prevailing on commercial terms).
            </p>
            <p>
              You may not transfer your rights or obligations without our prior written consent except where permitted by law. We may transfer these Terms as part of a merger, restructuring, or sale of the Service, subject to applicable law. Nothing in these Terms creates a partnership, employment, agency, or joint venture relationship.
            </p>
          </section>

          <section className="border-t border-slate-100 pt-6 space-y-1 text-[11px] text-slate-500">
            <div><strong>Service:</strong> TrussQA</div>
            <div><strong>Operator:</strong> TrussQA</div>
            <div><strong>Email:</strong> <a href="mailto:trussqa@gmail.com" className="font-mono text-indigo-600 hover:underline">trussqa@gmail.com</a></div>
            <div><strong>Address:</strong> (Only Accepting Email, for requirment please mail us to share private address on Email)</div>
            <div><strong>Website:</strong> <a href="https://trussqa.vercel.app" className="text-indigo-600 hover:underline">https://trussqa.vercel.app</a></div>
          </section>
        </div>
      </main>
    </div>
  );
}