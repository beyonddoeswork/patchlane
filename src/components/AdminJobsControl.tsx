"use client";

import React, { useEffect, useState } from "react";
import { Briefcase, Plus, Trash2, CheckCircle2, PauseCircle } from "lucide-react";
import { adminFetch } from "@/lib/adminFetch";

interface Job {
  _id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  salary?: string;
  description: string;
  applyUrl?: string;
  status: "open" | "closed";
}

export default function AdminJobsControl() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("Engineering");
  const [location, setLocation] = useState("Remote (India)");
  const [type, setType] = useState("Full-time");
  const [salary, setSalary] = useState("");
  const [applyUrl, setApplyUrl] = useState("");
  const [description, setDescription] = useState("");

  const loadJobs = async () => {
    try {
      const res = await fetch("/api/jobs?all=true", { cache: "no-store" });
      const data = await res.json();
      setJobs(data.jobs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const res = await adminFetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          department,
          location,
          type,
          salary,
          applyUrl,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post job");

      setJobs((prev) => [data.job, ...prev]);
      setTitle("");
      setSalary("");
      setApplyUrl("");
      setDescription("");
      setMessage("Job posted live on /jobs.");
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (job: Job) => {
    const nextStatus = job.status === "open" ? "closed" : "open";
    await adminFetch("/api/jobs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: job._id, status: nextStatus }),
    });
    setJobs((prev) =>
      prev.map((j) => (j._id === job._id ? { ...j, status: nextStatus } : j))
    );
  };

  const confirmDeleteJob = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminFetch(`/api/jobs?id=${deleteTarget._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setJobs((prev) => prev.filter((j) => j._id !== deleteTarget._id));
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Jobs Board Management
            </h3>
            <p className="text-xs text-slate-500">
              Post, pause, or delete roles shown on /jobs
            </p>
          </div>
        </div>
      </div>

      {/* Post New Job Form */}
      <form
        onSubmit={handleCreateJob}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4"
      >
        <input
          type="text"
          required
          placeholder="Job Title (e.g. Full-Stack Intern)"
          className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white outline-none focus:border-indigo-600"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Department (e.g. Engineering, Sales)"
          className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white outline-none focus:border-indigo-600"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        />
        <input
          type="text"
          placeholder="Location (e.g. Remote (India))"
          className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white outline-none focus:border-indigo-600"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <select
          className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white outline-none focus:border-indigo-600"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Internship">Internship</option>
          <option value="Contract">Contract</option>
        </select>
        <input
          type="text"
          placeholder="Compensation (optional, e.g. ₹25,000/mo)"
          className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white outline-none focus:border-indigo-600"
          value={salary}
          onChange={(e) => setSalary(e.target.value)}
        />
        <input
          type="url"
          placeholder="Apply Link (Google Form/Notion, optional)"
          className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white outline-none focus:border-indigo-600"
          value={applyUrl}
          onChange={(e) => setApplyUrl(e.target.value)}
        />
        <textarea
          required
          rows={3}
          placeholder="Role description, requirements, and what they'll work on..."
          className="sm:col-span-2 text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white outline-none focus:border-indigo-600"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="sm:col-span-2 flex items-center justify-between">
          <span className="text-xs text-emerald-600 font-medium">{message}</span>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {saving ? "Posting..." : "Post Job Live"}
          </button>
        </div>
      </form>

      {/* Existing Jobs List */}
      <div className="space-y-2">
        {loading ? (
          <p className="text-xs text-slate-400">Loading jobs...</p>
        ) : jobs.length === 0 ? (
          <p className="text-xs text-slate-400">No jobs posted yet.</p>
        ) : (
          jobs.map((job) => (
            <div
              key={job._id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 bg-white"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">
                    {job.title}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      job.status === "open"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {job.department} · {job.location} · {job.type}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(job)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                >
                  {job.status === "open" ? (
                    <>
                      <PauseCircle className="w-3.5 h-3.5" />
                      Close
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Reopen
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(job)}
                  className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title="Delete job"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* In-App Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Delete job posting?</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Permanently remove <strong>{deleteTarget.title}</strong> from your public jobs board?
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
                onClick={confirmDeleteJob}
                className="text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg transition cursor-pointer disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete Job"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}