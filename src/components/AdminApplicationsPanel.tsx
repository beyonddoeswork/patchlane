"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Mail,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { adminFetch } from "@/lib/adminFetch";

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

type StatusActionModal = {
  app: JobApplication;
  nextStatus: "interview" | "hired" | "rejected";
  sendEmail: boolean;
};

export default function AdminApplicationsPanel() {
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // In-app modal & toast state
  const [statusModal, setStatusModal] = useState<StatusActionModal | null>(null);
  const [customNote, setCustomNote] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<JobApplication | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  };

  const loadApps = async (targetPage = page) => {
    setLoading(true);
    try {
      const res = await adminFetch(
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
    } catch {
      notify("err", "Failed to load job applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApps(page);
  }, [page]);

  const openStatusModal = (
    app: JobApplication,
    nextStatus: "interview" | "hired" | "rejected"
  ) => {
    setCustomNote("");
    setStatusModal({ app, nextStatus, sendEmail: true });
  };

  const confirmStatusChange = async () => {
    if (!statusModal) return;
    const { app, nextStatus, sendEmail } = statusModal;

    setBusyId(app._id);
    try {
      const res = await adminFetch("/api/jobs/apply", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: app._id,
          status: nextStatus,
          sendEmail,
          customNote: customNote.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setApps((prev) =>
          prev.map((a) => (a._id === app._id ? { ...a, status: nextStatus } : a))
        );
        setStatusModal(null);
        setCustomNote("");
        if (sendEmail) {
          notify(
            "ok",
            data.emailSent
              ? `Updated to "${nextStatus}" and emailed ${app.email}.`
              : `Updated to "${nextStatus}" (SMTP not configured, so no email was sent).`
          );
        } else {
          notify("ok", `Status updated to "${nextStatus}".`);
        }
      } else {
        notify("err", data.error || "Failed to update application status.");
      }
    } catch {
      notify("err", "Network error while updating application.");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminFetch(
        `/api/jobs/apply?id=${encodeURIComponent(deleteTarget._id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setApps((prev) => prev.filter((a) => a._id !== deleteTarget._id));
        setTotal((prev) => Math.max(0, prev - 1));
        setDeleteTarget(null);
        notify("ok", `Deleted application from ${deleteTarget.fullName}.`);
      } else {
        notify("err", "Failed to delete application.");
      }
    } catch {
      notify("err", "Network error while deleting application.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 mt-6">
      {/* In-app Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[60] max-w-sm">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-xs font-semibold ${
              toast.type === "ok"
                ? "bg-white border-emerald-200 text-emerald-700"
                : "bg-white border-rose-200 text-rose-600"
            }`}
          >
            {toast.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span className="break-words">{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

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
                      <span className="text-sm font-bold text-slate-900">
                        {app.fullName}
                      </span>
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
                        download={
                          app.resumeFileName || `${app.fullName}-resume.pdf`
                        }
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
                      onClick={() => setDeleteTarget(app)}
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
                      <p className="text-slate-700 whitespace-pre-wrap">
                        {app.coverNote}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busyId === app._id}
                    onClick={() => openStatusModal(app, "interview")}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg transition cursor-pointer disabled:opacity-50"
                  >
                    <Mail className="w-3 h-3" />
                    Move to Interview & Email
                  </button>
                  <button
                    type="button"
                    disabled={busyId === app._id}
                    onClick={() => openStatusModal(app, "hired")}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition cursor-pointer disabled:opacity-50"
                  >
                    <Mail className="w-3 h-3" />
                    Hire & Email
                  </button>
                  <button
                    type="button"
                    disabled={busyId === app._id}
                    onClick={() => openStatusModal(app, "rejected")}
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

      {/* In-App Status & Email Modal */}
      {statusModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  statusModal.nextStatus === "hired"
                    ? "bg-emerald-50 text-emerald-600"
                    : statusModal.nextStatus === "interview"
                    ? "bg-amber-50 text-amber-600"
                    : "bg-rose-50 text-rose-600"
                }`}
              >
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900">
                  {statusModal.nextStatus === "interview"
                    ? `Invite ${statusModal.app.fullName} to Interview?`
                    : statusModal.nextStatus === "hired"
                    ? `Send Offer to ${statusModal.app.fullName}?`
                    : `Reject ${statusModal.app.fullName}?`}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  This will update their status to{" "}
                  <strong>{statusModal.nextStatus}</strong> and email{" "}
                  <strong>{statusModal.app.email}</strong>.
                </p>
              </div>
            </div>

            {statusModal.nextStatus === "interview" && (
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Optional note / meeting link
                </label>
                <textarea
                  rows={3}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="e.g. Google Meet link or preferred time slots..."
                  className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={busyId === statusModal.app._id}
                onClick={() => setStatusModal(null)}
                className="text-xs font-semibold text-slate-600 hover:bg-slate-100 px-4 py-2 rounded-lg transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === statusModal.app._id}
                onClick={confirmStatusChange}
                className={`text-xs font-bold text-white px-4 py-2 rounded-lg transition cursor-pointer disabled:opacity-60 ${
                  statusModal.nextStatus === "hired"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : statusModal.nextStatus === "interview"
                    ? "bg-amber-500 hover:bg-amber-600"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {busyId === statusModal.app._id
                  ? "Sending..."
                  : statusModal.nextStatus === "interview"
                  ? "Send Interview Email"
                  : statusModal.nextStatus === "hired"
                  ? "Send Offer Email"
                  : "Send Rejection Email"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-App Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Delete application?
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Permanently remove <strong>{deleteTarget.fullName}</strong>&apos;s
                  application for {deleteTarget.jobTitle}?
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="text-xs font-semibold text-slate-600 hover:bg-slate-100 px-4 py-2 rounded-lg transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg transition cursor-pointer disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete Application"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}