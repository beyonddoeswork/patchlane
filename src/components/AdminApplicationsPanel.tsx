"use client";

import React, { useEffect, useState } from "react";
import { Download, ExternalLink, Mail, Trash2, Users } from "lucide-react";

interface JobApplication {
  _id: string;
  jobTitle: string;
  fullName: string;
  email: string;
  phone?: string;
  country: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  coverNote?: string;
  resumeUrl?: string;
  resumeFileName?: string;
  resumeBase64?: string;
  status: "applied" | "reviewing" | "interview" | "hired" | "rejected";
  createdAt: string;
}

const STATUS_BADGE: Record<string, string> = {
  applied: "bg-slate-100 text-slate-700",
  reviewing: "bg-indigo-50 text-indigo-700",
  interview: "bg-amber-50 text-amber-700",
  hired: "bg-emerald-50 text-emerald-700",
  rejected: "bg-rose-50 text-rose-700",
};

const PAGE_SIZE = 10;

export default function AdminApplicationsPanel() {
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const loadApps = async (targetPage = page) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/jobs/apply?page=${targetPage}&limit=${PAGE_SIZE}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      setApps(data.applications || []);
      if (data.pagination) {
        setPage(data.pagination.page);
        setTotalPages(data.pagination.totalPages);
        setTotal(data.pagination.total);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApps(page);
  }, [page]);

  const handleStatusChange = async (
    app: JobApplication,
    nextStatus: JobApplication["status"],
    sendEmail: boolean
  ) => {
    let customNote = "";
    if (sendEmail && nextStatus === "interview") {
      customNote =
        prompt("Optional note / meeting link to include in the interview email:", "") || "";
    }

    setBusyId(app._id);
    try {
      const res = await fetch("/api/jobs/apply", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: app._id,
          status: nextStatus,
          sendEmail,
          customNote,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setApps((prev) =>
          prev.map((a) => (a._id === app._id ? { ...a, status: nextStatus } : a))
        );
        if (sendEmail) {
          alert(
            data.emailSent
              ? `Updated to "${nextStatus}" and emailed ${app.email}.`
              : `Updated to "${nextStatus}" (SMTP not configured, so no email was sent).`
          );
        }
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this application permanently?")) return;
    await fetch(`/api/jobs/apply?id=${id}`, { method: "DELETE" });
    await loadApps(page);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 mt-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Job Applications ({total})
            </h3>
            <p className="text-xs text-slate-500">
              Review resumes and send Interview, Offer, or Rejection emails
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-slate-400">Loading applications...</p>
      ) : apps.length === 0 ? (
        <p className="text-xs text-slate-400 py-4 text-center">
          No applications submitted yet.
        </p>
      ) : (
        <>
          <div className="space-y-3">
            {apps.map((app) => (
              <div
                key={app._id}
                className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{app.fullName}</span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          STATUS_BADGE[app.status] || STATUS_BADGE.applied
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Applied for <strong>{app.jobTitle}</strong> · {app.country}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {app.email} {app.phone ? `· ${app.phone}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {app.resumeBase64 && (
                      <a
                        href={app.resumeBase64}
                        download={app.resumeFileName || `${app.fullName}-resume.pdf`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 text-slate-700"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download CV
                      </a>
                    )}
                    {app.resumeUrl && (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 text-slate-700"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        CV Link
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(app._id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="Delete application"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {(app.linkedinUrl || app.portfolioUrl || app.coverNote) && (
                  <div className="text-xs text-slate-600 bg-white border border-slate-100 rounded-lg p-3 space-y-1.5">
                    <div className="flex flex-wrap gap-3">
                      {app.linkedinUrl && (
                        <a
                          href={app.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-600 hover:underline font-medium"
                        >
                          LinkedIn ↗
                        </a>
                      )}
                      {app.portfolioUrl && (
                        <a
                          href={app.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-600 hover:underline font-medium"
                        >
                          Portfolio / GitHub ↗
                        </a>
                      )}
                    </div>
                    {app.coverNote && (
                      <p className="text-slate-700 whitespace-pre-wrap">{app.coverNote}</p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busyId === app._id}
                    onClick={() => handleStatusChange(app, "interview", true)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg transition cursor-pointer disabled:opacity-50"
                  >
                    <Mail className="w-3 h-3" />
                    Move to Interview & Email
                  </button>
                  <button
                    type="button"
                    disabled={busyId === app._id}
                    onClick={() => handleStatusChange(app, "hired", true)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition cursor-pointer disabled:opacity-50"
                  >
                    <Mail className="w-3 h-3" />
                    Hire & Email
                  </button>
                  <button
                    type="button"
                    disabled={busyId === app._id}
                    onClick={() => handleStatusChange(app, "rejected", true)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg transition cursor-pointer disabled:opacity-50"
                  >
                    <Mail className="w-3 h-3" />
                    Reject & Email
                  </button>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              <span className="text-slate-500">
                Page <strong className="text-slate-800">{page}</strong> of{" "}
                <strong className="text-slate-800">{totalPages}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages || loading}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}