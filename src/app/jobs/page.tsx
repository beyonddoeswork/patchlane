"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  MapPin,
  Clock,
  IndianRupee,
} from "lucide-react";

interface Job {
  _id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  salary?: string;
  description: string;
  applyUrl?: string;
  createdAt: string;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await fetch("/api/jobs", { cache: "no-store" });
        const data = await res.json();
        setJobs(data.jobs || []);
      } catch {
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };
    loadJobs();
  }, []);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col selection:bg-indigo-600 selection:text-white">
      <header className="border-b border-slate-800/80 px-6 py-4 max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="font-black text-xl tracking-tight text-white"
        >
          TrussQA<span className="text-indigo-500">.</span>
        </Link>
        <Link
          href="/"
          className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1.5 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-16">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium mb-4">
            <Briefcase className="w-3.5 h-3.5" />
            Careers at TrussQA
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
            Build cleaner handoffs with us.
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            We&apos;re a small, fast-moving team building QA and scope-approval
            workflows for agencies and retail businesses. Explore our open roles
            below.
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-32 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl bg-slate-900/50 border border-slate-800 p-10 text-center">
            <Briefcase className="w-8 h-8 text-slate-600 mx-auto mb-3" />
            <h2 className="text-base font-bold text-white mb-1">
              No open roles right now
            </h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              We&apos;re not actively hiring for a specific seat today, but
              check back soon or reach out via Contact Us if you think you&apos;d
              be a great fit.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => {
              const applyHref =
                job.applyUrl ||
                `mailto:careers@trussqa.com?subject=${encodeURIComponent(
                  `Application for ${job.title}`
                )}`;
              const isExternal = Boolean(job.applyUrl);

              return (
                <div
                  key={job._id}
                  className="rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 p-6 transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                          {job.department}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-white">
                        {job.title}
                      </h2>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-500" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          {job.type}
                        </span>
                        {job.salary && (
                          <span className="inline-flex items-center gap-1">
                            <IndianRupee className="w-3.5 h-3.5 text-slate-500" />
                            {job.salary}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line pt-2 max-w-2xl">
                        {job.description}
                      </p>
                    </div>

                    <a
                      href={applyHref}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="shrink-0 inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition shadow-xs"
                    >
                      Apply Now
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800/80 px-6 py-6 max-w-5xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <div>
          <span className="font-bold text-white">TrussQA.</span> © 2026 BeYonD
          Corp. All rights reserved.
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link href="/contact" className="underline hover:text-white transition">
            Contact Us
          </Link>
          <Link href="/terms" className="underline hover:text-white transition">
            Terms of Service
          </Link>
          <Link href="/privacy" className="underline hover:text-white transition">
            Privacy Policy
          </Link>
          <Link href="/eula" className="underline hover:text-white transition">
            EULA
          </Link>
          <Link href="/jobs" className="underline text-white transition">
            Jobs
          </Link>
        </div>
      </footer>
    </div>
  );
}