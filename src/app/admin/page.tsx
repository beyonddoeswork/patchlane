"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AdminJobsControl from "@/components/AdminJobsControl";
import AdminApplicationsPanel from "@/components/AdminApplicationsPanel";
import { adminFetch } from "@/lib/adminFetch";
import {
  Mail,
  CheckCircle2,
  Circle,
  Trash2,
  RefreshCw,
  Reply,
  Inbox,
  Building2,
  ShieldCheck,
  ArrowLeft,
  FolderKanban,
  Users,
  AlertCircle,
  KeyRound,
  ExternalLink,
  Search,
  FileCheck,
  Palette,
  DollarSign,
  Activity,
  Send,
  ShieldAlert,
  Megaphone,
  PauseCircle,
  PlayCircle,
  UserPlus,
  UserMinus,
  ChevronDown,
  ChevronUp,
  Plus,
  X,
  Briefcase,
  AlertTriangle,
} from "lucide-react";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: "unread" | "read";
  createdAt: string;
}

interface CompanyRecord {
  id: string;
  agencyName: string;
  email: string;
  phone?: string;
  plan?: string;
  projectCount: number;
  createdAt?: string;
}

interface ProjectRecord {
  id: string;
  name: string;
  slug: string;
  ownerEmail: string;
  accessCode?: string;
  branding?: { agencyName?: string; logoUrl?: string; accentColor?: string } | null;
  isSuspended?: boolean;
  suspensionReason?: string;
  reportCount: number;
  assignedDevelopers: { email: string; role: string }[];
  createdAt?: string;
}

interface AuditLogRecord {
  id: string;
  projectId: string;
  summary: string;
  amount: number;
  currency: string;
  signerName: string;
  signerEmail: string;
  signedAt: string;
  auditToken: string;
}

interface AdminStats {
  totalAgencies: number;
  totalProjects: number;
  totalReports: number;
  approvedScopeCount: number;
  pendingScopeCount: number;
  approvedInrTotal: number;
  approvedUsdTotal: number;
}

type ConfirmModalState = {
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: "danger" | "primary" | "warning";
  withInput?: {
    label: string;
    placeholder: string;
    defaultValue: string;
  };
  onConfirm: (inputValue?: string) => Promise<void> | void;
};

function ConfirmModal({
  modal,
  onClose,
}: {
  modal: ConfirmModalState | null;
  onClose: () => void;
}) {
  const [inputVal, setInputVal] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (modal?.withInput) {
      setInputVal(modal.withInput.defaultValue || "");
    } else {
      setInputVal("");
    }
  }, [modal]);

  if (!modal) return null;

  const tone = modal.tone || "primary";
  const iconBg =
    tone === "danger"
      ? "bg-rose-50 text-rose-600"
      : tone === "warning"
      ? "bg-amber-50 text-amber-600"
      : "bg-indigo-50 text-indigo-600";

  const confirmBtn =
    tone === "danger"
      ? "bg-rose-600 hover:bg-rose-700 text-white"
      : tone === "warning"
      ? "bg-amber-600 hover:bg-amber-700 text-white"
      : "bg-indigo-600 hover:bg-indigo-700 text-white";

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await modal.onConfirm(modal.withInput ? inputVal : undefined);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
            {tone === "danger" ? (
              <Trash2 className="w-5 h-5" />
            ) : tone === "warning" ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <ShieldCheck className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900">{modal.title}</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {modal.description}
            </p>
          </div>
        </div>

        {modal.withInput && (
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              {modal.withInput.label}
            </label>
            <textarea
              rows={3}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder={modal.withInput.placeholder}
              className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 leading-relaxed"
            />
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="text-xs font-semibold text-slate-600 hover:bg-slate-100 px-4 py-2 rounded-lg transition cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleConfirm}
            className={`text-xs font-bold px-4 py-2 rounded-lg transition cursor-pointer disabled:opacity-60 ${confirmBtn}`}
          >
            {busy ? "Working..." : modal.confirmLabel || "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ContactInboxSection({
  onRequestConfirm,
  onNotify,
}: {
  onRequestConfirm: (m: ConfirmModalState) => void;
  onNotify: (type: "ok" | "err", text: string) => void;
}) {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [counts, setCounts] = useState({ all: 0, unread: 0 });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const fetchMessages = async (targetPage = page, targetFilter = filter) => {
    setLoading(true);
    try {
      const res = await adminFetch(
        `/api/contact?page=${targetPage}&limit=20&filter=${targetFilter}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (res.ok) {
        setMessages(data.messages || []);
        setSelectedIds(new Set());
        if (data.counts) setCounts(data.counts);
        if (data.pagination) {
          setPage(data.pagination.page);
          setTotalPages(data.pagination.totalPages);
        }
      }
    } catch (err) {
      console.error("Failed to load inbox:", err);
      onNotify("err", "Failed to load contact messages.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages(page, filter);
  }, [page, filter]);

  const toggleReadStatus = async (msg: ContactMessage) => {
    const nextStatus = msg.status === "unread" ? "read" : "unread";
    setMessages((prev) =>
      filter === "unread" && nextStatus === "read"
        ? prev.filter((m) => m.id !== msg.id)
        : prev.map((m) => (m.id === msg.id ? { ...m, status: nextStatus } : m))
    );
    setCounts((prev) => ({
      ...prev,
      unread:
        nextStatus === "read"
          ? Math.max(0, prev.unread - 1)
          : prev.unread + 1,
    }));

    const res = await adminFetch("/api/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: msg.id, status: nextStatus }),
    });
    if (!res.ok) {
      await fetchMessages(page, filter);
      onNotify("err", "Failed to update message status.");
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allVisibleSelected =
    messages.length > 0 && messages.every((m) => selectedIds.has(m.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(messages.map((m) => m.id)));
    }
  };

  const openDeleteModal = (targetIds: string[]) => {
    const count = targetIds.length;
    onRequestConfirm({
      title: count > 1 ? `Delete ${count} messages?` : "Delete this message?",
      description:
        count > 1
          ? "The selected contact messages will be permanently removed from your inbox."
          : "This contact message will be permanently removed from your inbox.",
      confirmLabel: count > 1 ? `Delete ${count} Messages` : "Delete Message",
      tone: "danger",
      onConfirm: async () => {
        try {
          const res = await adminFetch("/api/contact", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ids: targetIds }),
          });
          if (res.ok) {
            const deletedSet = new Set(targetIds);
            const removedUnread = messages.filter(
              (m) => deletedSet.has(m.id) && m.status === "unread"
            ).length;

            setMessages((prev) => prev.filter((m) => !deletedSet.has(m.id)));
            setCounts((prev) => ({
              all: Math.max(0, prev.all - count),
              unread: Math.max(0, prev.unread - removedUnread),
            }));
            setSelectedIds((prev) => {
              const next = new Set(prev);
              targetIds.forEach((id) => next.delete(id));
              return next;
            });
            onNotify(
              "ok",
              count > 1 ? `Deleted ${count} messages.` : "Message deleted."
            );
          } else {
            onNotify("err", "Failed to delete message(s).");
          }
        } catch {
          onNotify("err", "Network error while deleting message(s).");
        }
      },
    });
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Inbox className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">Contact Inbox</h2>
              {counts.unread > 0 && (
                <span className="text-[11px] font-bold bg-indigo-600 text-white px-2 py-0.5 rounded-full">
                  {counts.unread} new
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Inquiries submitted via the public Contact page
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-slate-100 p-1 rounded-lg flex text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setPage(1);
              }}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                filter === "all"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              All ({counts.all})
            </button>
            <button
              type="button"
              onClick={() => {
                setFilter("unread");
                setPage(1);
              }}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                filter === "unread"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Unread ({counts.unread})
            </button>
          </div>

          <button
            type="button"
            onClick={() => fetchMessages(page, filter)}
            className="text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-slate-500 py-8 text-center animate-pulse">
          Loading contact messages...
        </p>
      ) : messages.length === 0 ? (
        <div className="text-center py-10 text-slate-400">
          <Mail className="w-7 h-7 mx-auto mb-2 text-slate-300" />
          <p className="text-sm font-semibold text-slate-600">No messages found</p>
          <p className="text-xs mt-1">
            Submissions from the public Contact page will appear here automatically.
          </p>
        </div>
      ) : (
        <>
          {/* Selection & Bulk Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allVisibleSelected}
                onChange={toggleSelectAll}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              <span>
                {allVisibleSelected
                  ? "Deselect all"
                  : `Select all (${messages.length})`}
              </span>
            </label>

            {selectedIds.size > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  {selectedIds.size} selected
                </span>
                <button
                  type="button"
                  onClick={() => openDeleteModal(Array.from(selectedIds))}
                  className="inline-flex items-center gap-1.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg transition cursor-pointer shadow-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Selected ({selectedIds.size})</span>
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {messages.map((msg) => {
              const isSelected = selectedIds.has(msg.id);
              return (
                <div
                  key={msg.id}
                  className={`border rounded-xl p-4 transition ${
                    isSelected
                      ? "bg-rose-50/40 border-rose-300 ring-1 ring-rose-200"
                      : msg.status === "unread"
                      ? "bg-indigo-50/30 border-indigo-200"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOne(msg.id)}
                        className="mt-1 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
                        aria-label={`Select message from ${msg.name}`}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">
                            {msg.name}
                          </span>
                          <span className="text-xs text-slate-500">
                            &lt;{msg.email}&gt;
                          </span>
                          <span className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                            {msg.topic}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {msg.createdAt
                            ? new Date(msg.createdAt).toLocaleString()
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={`mailto:${msg.email}?subject=${encodeURIComponent(
                          `Re: ${msg.topic} — TrussQA`
                        )}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition"
                      >
                        <Reply className="w-3.5 h-3.5" />
                        <span>Reply</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => toggleReadStatus(msg)}
                        className="inline-flex items-center gap-1 text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        {msg.status === "unread" ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Mark Read</span>
                          </>
                        ) : (
                          <>
                            <Circle className="w-3.5 h-3.5 text-slate-400" />
                            <span>Unread</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => openDeleteModal([msg.id])}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                        title="Delete message"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-wrap leading-relaxed bg-slate-50/80 border border-slate-100 rounded-lg p-3 mt-2 sm:ml-7">
                    {msg.message}
                  </p>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 text-xs">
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
    </section>
  );
}

function PlatformStatusControl() {
  const [bannerEnabled, setBannerEnabled] = useState(false);
  const [bannerText, setBannerText] = useState("");
  const [bannerTone, setBannerTone] = useState<"info" | "warning" | "critical">("info");
  const [readOnlyMode, setReadOnlyMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/platform/status", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        setBannerEnabled(Boolean(data.bannerEnabled));
        setBannerText(data.bannerText || "");
        setBannerTone(data.bannerTone || "info");
        setReadOnlyMode(Boolean(data.readOnlyMode));
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await adminFetch("/api/platform/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bannerEnabled,
          bannerText,
          bannerTone,
          readOnlyMode,
        }),
      });
      if (res.ok) {
        setFeedback("Platform status updated live.");
      } else {
        setFeedback("Failed to save platform status.");
      }
    } catch {
      setFeedback("Network error while saving status.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
      <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
        <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
          <Megaphone className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Platform Banner & Maintenance Mode
          </h2>
          <p className="text-xs text-slate-500">
            Display a live notice across every agency dashboard or freeze new writes during deploys
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex flex-wrap gap-5">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={bannerEnabled}
              onChange={(e) => setBannerEnabled(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Show Announcement Banner</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
            <input
              type="checkbox"
              checked={readOnlyMode}
              onChange={(e) => setReadOnlyMode(e.target.checked)}
              className="rounded border-rose-300 text-rose-600 focus:ring-rose-500"
            />
            <span>Enable Read-Only Maintenance Mode</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Banner Message
            </label>
            <input
              type="text"
              maxLength={280}
              placeholder="e.g. Scheduled database update tonight at 11:30 PM IST."
              value={bannerText}
              onChange={(e) => setBannerText(e.target.value)}
              className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Color Tone
            </label>
            <select
              value={bannerTone}
              onChange={(e) => setBannerTone(e.target.value as "info" | "warning" | "critical")}
              className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
            >
              <option value="info">Info (Indigo)</option>
              <option value="warning">Warning (Amber)</option>
              <option value="critical">Critical (Red)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-xs font-semibold text-emerald-700">
            {feedback || ""}
          </span>
          <button
            type="submit"
            disabled={saving}
            className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 rounded-lg transition cursor-pointer disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Live Status"}
          </button>
        </div>
      </form>
    </section>
  );
}

function OpsAndEmailSection({
  companies,
  onRequestConfirm,
}: {
  companies: CompanyRecord[];
  onRequestConfirm: (m: ConfirmModalState) => void;
}) {
  const [health, setHealth] = useState<{
    status: string;
    db: { connected: boolean; latencyMs: number | null };
    smtpConfigured: boolean;
    diagnostics: { stuckPendingQuotes: number; totalReports: number; projectsWithBranding: number };
    checkedAt?: string;
  } | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(true);
  const [testEmail, setTestEmail] = useState("");
  const [testingSmtp, setTestingSmtp] = useState(false);

  // Email Composer State
  const [mode, setMode] = useState<"broadcast" | "individual">("broadcast");
  const [category, setCategory] = useState<"policy" | "security" | "update">("policy");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const runHealthCheck = async () => {
    setLoadingHealth(true);
    try {
      const res = await adminFetch("/api/admin/ops", { cache: "no-store" });
      const data = await res.json();
      setHealth(data);
    } catch {
      setHealth(null);
    } finally {
      setLoadingHealth(false);
    }
  };

  useEffect(() => {
    runHealthCheck();
  }, []);

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    setFeedback(null);
    try {
      const res = await adminFetch("/api/admin/ops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test_smtp", testEmail }),
      });
      const data = await res.json();
      if (res.ok) setFeedback({ type: "ok", text: data.message });
      else setFeedback({ type: "err", text: data.error || "SMTP test failed." });
    } catch {
      setFeedback({ type: "err", text: "Network error during SMTP test." });
    } finally {
      setTestingSmtp(false);
    }
  };

  const applyTemplate = (tpl: "privacy" | "security" | "update") => {
    if (tpl === "privacy") {
      setCategory("policy");
      setMode("broadcast");
      setSubject("Updated Privacy Policy & Terms of Service — TrussQA");
      setMessage(
        "Hello,\n\nWe have updated our Privacy Policy and Terms of Service to reflect recent platform improvements and clearer data-handling standards.\n\nPlease review the latest version from your TrussQA dashboard. Continued use of the platform constitutes acceptance of the updated terms.\n\nIf you have any questions, feel free to reach out through the Contact page.\n\nBest,\nTrussQA Team"
      );
    } else if (tpl === "security") {
      setCategory("security");
      setMode("individual");
      setSubject("Action Required: Unusual Activity Detected on Your Account");
      setMessage(
        "Hello,\n\nOur monitoring noticed unusual activity associated with your TrussQA workspace. As a precaution, we recommend:\n\n1. Rotating your project access code from your dashboard.\n2. Updating your account password.\n3. Reviewing your assigned team members.\n\nIf you did not authorize recent changes, please reply or contact support immediately so we can lock down your workspace.\n\nRegards,\nTrussQA Security Ops"
      );
    } else {
      setCategory("update");
      setMode("broadcast");
      setSubject("TrussQA Platform Update: What's New");
      setMessage(
        "Hello,\n\nWe have shipped a new set of improvements across TrussQA, including enhanced reporting, custom branding options, and faster scope sign-offs.\n\nLog in to your dashboard to check out the updates.\n\nBest,\nTrussQA Team"
      );
    }
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    onRequestConfirm({
      title: mode === "broadcast" ? "Send Broadcast Email?" : "Send Account Alert?",
      description:
        mode === "broadcast"
          ? "This will send your email via BCC to ALL registered agencies and project owners."
          : `Send this email to ${recipientEmail}?`,
      confirmLabel: mode === "broadcast" ? "Send Broadcast" : "Send Email",
      tone: mode === "broadcast" ? "warning" : "primary",
      onConfirm: async () => {
        setSending(true);
        setFeedback(null);
        try {
          const res = await adminFetch("/api/admin/ops", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "send_email",
              mode,
              category,
              recipientEmail,
              subject,
              message,
            }),
          });
          const data = await res.json();
          if (res.ok) {
            setFeedback({ type: "ok", text: data.message });
            setSubject("");
            setMessage("");
          } else {
            setFeedback({ type: "err", text: data.error || "Failed to send email." });
          }
        } catch {
          setFeedback({ type: "err", text: "Network error while sending email." });
        } finally {
          setSending(false);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <PlatformStatusControl />

      {/* System Health Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">System Health & Diagnostics</h2>
              <p className="text-xs text-slate-500">
                Live MongoDB latency, SMTP status, and stuck quote alerts
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={runHealthCheck}
            className="text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingHealth ? "animate-spin" : ""}`} />
            <span>Re-ping</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              MongoDB Ping
            </span>
            <p className="text-lg font-black mt-1 text-slate-900">
              {loadingHealth
                ? "Checking..."
                : health?.db?.connected
                ? `${health.db.latencyMs} ms`
                : "Offline"}
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              SMTP Config
            </span>
            <p
              className={`text-lg font-black mt-1 ${
                health?.smtpConfigured ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {loadingHealth
                ? "Checking..."
                : health?.smtpConfigured
                ? "Ready"
                : "Missing .env"}
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
              Stuck Quotes (&gt;7 days)
            </span>
            <p className="text-lg font-black mt-1 text-slate-900">
              {loadingHealth ? "—" : health?.diagnostics?.stuckPendingQuotes ?? 0}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
          <input
            type="email"
            placeholder="Your email for SMTP test (optional if SMTP_USER is set)"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            className="flex-1 min-w-[220px] text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            disabled={testingSmtp}
            onClick={handleTestSmtp}
            className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg transition cursor-pointer disabled:opacity-60"
          >
            {testingSmtp ? "Sending Test..." : "Send Test Email"}
          </button>
        </div>
      </section>

      {/* Email Broadcast & Account Alerts Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Megaphone className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Broadcasts & Account Security Alerts
              </h2>
              <p className="text-xs text-slate-500">
                Send policy updates to all agencies (via BCC) or alert a specific account
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => applyTemplate("privacy")}
              className="text-[11px] font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
            >
              Privacy Policy Template
            </button>
            <button
              type="button"
              onClick={() => applyTemplate("security")}
              className="text-[11px] font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 px-2.5 py-1.5 rounded-lg transition flex items-center gap-1 cursor-pointer"
            >
              <ShieldAlert className="w-3 h-3" />
              <span>Suspicious Activity</span>
            </button>
            <button
              type="button"
              onClick={() => applyTemplate("update")}
              className="text-[11px] font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
            >
              Platform Update
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`mb-4 p-3 rounded-xl text-xs font-semibold border ${
              feedback.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-rose-50 border-rose-200 text-rose-600"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <form onSubmit={handleSendEmail} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Recipient Mode
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as "broadcast" | "individual")}
                className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
              >
                <option value="broadcast">All Agencies & Owners (BCC Broadcast)</option>
                <option value="individual">Single Company / Account</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Email Badge Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as "policy" | "security" | "update")}
                className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
              >
                <option value="policy">Policy Update (Indigo)</option>
                <option value="security">Security Notice (Red)</option>
                <option value="update">Platform Update (Green)</option>
              </select>
            </div>
          </div>

          {mode === "individual" && (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Target Company / Account Email
              </label>
              <input
                type="email"
                list="agency-emails"
                required
                placeholder="owner@agency.com"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
              />
              <datalist id="agency-emails">
                {companies.map((c) => (
                  <option key={c.id} value={c.email}>
                    {c.agencyName}
                  </option>
                ))}
              </datalist>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Subject</label>
            <input
              type="text"
              required
              placeholder="e.g., Updated Privacy Policy — TrussQA"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Message</label>
            <textarea
              required
              rows={6}
              placeholder="Write your update or security notice..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 leading-relaxed"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg transition cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {sending
                  ? "Sending..."
                  : mode === "broadcast"
                  ? "Send Broadcast Email"
                  : "Send Account Alert"}
              </span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<CompanyRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    totalAgencies: 0,
    totalProjects: 0,
    totalReports: 0,
    approvedScopeCount: 0,
    pendingScopeCount: 0,
    approvedInrTotal: 0,
    approvedUsdTotal: 0,
  });

  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"inbox" | "projects" | "audit" | "ops" | "jobs">("projects");

  // Team Inspector state
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [newDevEmail, setNewDevEmail] = useState("");
  const [newDevRole, setNewDevRole] = useState("developer");
  const [teamBusy, setTeamBusy] = useState(false);

  // Provision Agency Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState("");
  const [newOwnerEmail, setNewOwnerEmail] = useState("");
  const [newCompanyPhone, setNewCompanyPhone] = useState("");
  const [creatingCompany, setCreatingCompany] = useState(false);

  // Global in-app confirm modal + toast state
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  };

  const fetchAdminData = async () => {
    setLoadingData(true);
    setDataError("");
    try {
      const res = await adminFetch("/api/admin/companies", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setCompanies(data.companies || []);
        setProjects(data.projects || []);
        setAuditLogs(data.auditLogs || []);
        if (data.stats) setStats(data.stats);
      } else {
        setDataError(data.error || "Unable to load admin ops data.");
      }
    } catch {
      setDataError("Network error while loading admin console.");
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleToggleSuspend = (slug: string, currentSuspended?: boolean) => {
    const nextState = !currentSuspended;

    setConfirmModal({
      title: nextState ? `Suspend "${slug}"?` : `Reactivate "${slug}"?`,
      description: nextState
        ? "This reason will be emailed to the owner and displayed on their dashboard."
        : "This will restore workspace access and notify the owner via email.",
      confirmLabel: nextState ? "Suspend Project" : "Reactivate Project",
      tone: nextState ? "warning" : "primary",
      withInput: nextState
        ? {
            label: "Suspension Reason",
            placeholder: "Enter reason for suspending this project...",
            defaultValue: "Pending verification / administrative review.",
          }
        : undefined,
      onConfirm: async (inputValue) => {
        const reason = nextState
          ? inputValue?.trim() || "Administrative review. Please contact TrussQA support."
          : "";

        const res = await adminFetch("/api/admin/companies", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "toggle_suspend",
            projectSlug: slug,
            isSuspended: nextState,
            reason,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          setProjects((prev) =>
            prev.map((p) =>
              p.slug === slug
                ? { ...p, isSuspended: data.isSuspended, suspensionReason: data.suspensionReason }
                : p
            )
          );
          notify("ok", data.message);
        } else {
          notify("err", data.error || "Failed to update suspension state.");
        }
      },
    });
  };

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingCompany(true);
    try {
      const res = await adminFetch("/api/admin/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_company",
          companyName: newCompanyName.trim(),
          ownerEmail: newOwnerEmail.trim(),
          phone: newCompanyPhone.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setShowCreateModal(false);
        setNewCompanyName("");
        setNewOwnerEmail("");
        setNewCompanyPhone("");
        notify("ok", "Agency provisioned successfully.");
        await fetchAdminData();
      } else {
        notify("err", data.error || "Failed to provision agency.");
      }
    } finally {
      setCreatingCompany(false);
    }
  };

  const handleAssignMember = async (slug: string) => {
    if (!newDevEmail.trim()) return;
    setTeamBusy(true);
    try {
      const res = await adminFetch("/api/admin/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assign_member",
          projectSlug: slug,
          developerEmail: newDevEmail.trim(),
          role: newDevRole,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setNewDevEmail("");
        notify(
          "ok",
          data.temporaryPassword
            ? `Added & invited! Temp password: ${data.temporaryPassword}`
            : "Existing user added to project and emailed."
        );
        await fetchAdminData();
      } else {
        notify("err", data.error || "Failed to assign member.");
      }
    } finally {
      setTeamBusy(false);
    }
  };

  const handleRemoveMember = (slug: string, email: string) => {
    setConfirmModal({
      title: `Remove ${email}?`,
      description: `This developer will lose access to "/${slug}" and receive a removal email.`,
      confirmLabel: "Remove Member",
      tone: "danger",
      withInput: {
        label: "Reason for removal",
        placeholder: "Roster adjustment",
        defaultValue: "Roster adjustment",
      },
      onConfirm: async (reason) => {
        setTeamBusy(true);
        try {
          const res = await adminFetch("/api/admin/companies", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "remove_member",
              projectSlug: slug,
              developerEmail: email,
              reason: reason || "Roster adjustment",
            }),
          });
          if (res.ok) {
            notify("ok", `${email} removed from /${slug}.`);
            await fetchAdminData();
          } else {
            notify("err", "Failed to remove member.");
          }
        } finally {
          setTeamBusy(false);
        }
      },
    });
  };

  const handleRegenCode = (slug: string) => {
    setConfirmModal({
      title: `Regenerate code for "/${slug}"?`,
      description: "The old access code will stop working immediately.",
      confirmLabel: "Regenerate Code",
      tone: "warning",
      onConfirm: async () => {
        const res = await adminFetch("/api/admin/companies", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "regenerate_code", projectSlug: slug }),
        });
        const data = await res.json();
        if (res.ok) {
          setProjects((prev) =>
            prev.map((p) => (p.slug === slug ? { ...p, accessCode: data.accessCode } : p))
          );
          notify("ok", `New access code: ${data.accessCode}`);
        } else {
          notify("err", data.error || "Failed to regenerate code.");
        }
      },
    });
  };

  const handleClearBranding = (slug: string) => {
    setConfirmModal({
      title: `Reset branding for "/${slug}"?`,
      description: "This will revert the workspace back to default TrussQA branding.",
      confirmLabel: "Reset Branding",
      tone: "warning",
      onConfirm: async () => {
        const res = await adminFetch("/api/admin/companies", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "clear_branding", projectSlug: slug }),
        });
        if (res.ok) {
          setProjects((prev) =>
            prev.map((p) => (p.slug === slug ? { ...p, branding: null } : p))
          );
          notify("ok", `Branding reset for /${slug}.`);
        } else {
          notify("err", "Failed to clear branding.");
        }
      },
    });
  };

  const handleDeleteProject = (slug: string) => {
    setConfirmModal({
      title: `Permanently delete "/${slug}"?`,
      description: "This will delete the project along with all of its reports and chat messages. This cannot be undone.",
      confirmLabel: "Delete Project",
      tone: "danger",
      onConfirm: async () => {
        const res = await adminFetch("/api/admin/companies", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "delete_project", projectSlug: slug }),
        });
        if (res.ok) {
          setProjects((prev) => prev.filter((p) => p.slug !== slug));
          notify("ok", `Deleted project /${slug}.`);
        } else {
          notify("err", "Failed to delete project.");
        }
      },
    });
  };

  const handleResetPassword = (email: string) => {
    setConfirmModal({
      title: `Reset password for ${email}?`,
      description: "A new temporary password will be generated and emailed directly to this user.",
      confirmLabel: "Reset & Email",
      tone: "primary",
      onConfirm: async () => {
        const res = await adminFetch("/api/admin/companies", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "reset_password",
            targetEmail: email,
            resetBy: "TrussQA Super Admin",
          }),
        });
        const data = await res.json();
        if (res.ok) {
          notify("ok", `Password reset for ${email}: ${data.newPassword}`);
        } else {
          notify("err", data.error || "Could not reset password.");
        }
      },
    });
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredProjects = projects.filter(
    (p) =>
      !q ||
      p.name?.toLowerCase().includes(q) ||
      p.slug?.toLowerCase().includes(q) ||
      p.ownerEmail?.toLowerCase().includes(q)
  );

  const filteredAudits = auditLogs.filter(
    (a) =>
      !q ||
      a.projectId?.toLowerCase().includes(q) ||
      a.summary?.toLowerCase().includes(q) ||
      a.signerEmail?.toLowerCase().includes(q) ||
      a.signerName?.toLowerCase().includes(q)
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-600 selection:text-white">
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
            <span className="break-all">{toast.text}</span>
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

      {/* Admin Top Header */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-black text-2xl tracking-tight text-slate-900">
              TrussQA<span className="text-indigo-600">.</span>
            </Link>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3 text-indigo-400" />
              <span>Website Ops</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchAdminData}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-2 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`} />
              <span>Sync</span>
            </button>

            <Link
              href="/dashboard"
              className="text-xs font-semibold text-slate-600 hover:text-indigo-600 bg-slate-100 hover:bg-indigo-50 px-3.5 py-2 rounded-lg transition flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Agency Dashboard</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {dataError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{dataError}</span>
          </div>
        )}

        {/* Platform KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Agencies & Projects
            </span>
            <p className="text-2xl font-black text-slate-900 mt-1">
              {stats.totalProjects}
              <span className="text-xs font-semibold text-slate-400 ml-1.5">
                / {stats.totalAgencies} agencies
              </span>
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Total Reports Logged
            </span>
            <p className="text-2xl font-black text-slate-900 mt-1">{stats.totalReports}</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              Signed Scope Volume
            </span>
            <p className="text-lg font-black text-emerald-700 mt-1.5">
              ₹{stats.approvedInrTotal.toLocaleString("en-IN")}
              {stats.approvedUsdTotal > 0 && (
                <span className="text-xs font-bold text-slate-500 ml-1.5">
                  + ${stats.approvedUsdTotal.toLocaleString()}
                </span>
              )}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
              Scope Sign-Offs
            </span>
            <p className="text-2xl font-black text-slate-900 mt-1">
              {stats.approvedScopeCount}
              <span className="text-xs font-semibold text-amber-600 ml-1.5">
                ({stats.pendingScopeCount} pending)
              </span>
            </p>
          </div>
        </div>

        {/* Tab Switcher + Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("projects")}
              className={`inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-lg transition cursor-pointer ${
                activeTab === "projects"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Projects & Agencies ({projects.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("audit")}
              className={`inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-lg transition cursor-pointer ${
                activeTab === "audit"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
              }`}
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>Scope Audit Log ({auditLogs.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("inbox")}
              className={`inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-lg transition cursor-pointer ${
                activeTab === "inbox"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>Contact Messages</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("jobs")}
              className={`inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-lg transition cursor-pointer ${
                activeTab === "jobs"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Jobs</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("ops")}
              className={`inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-lg transition cursor-pointer ${
                activeTab === "ops"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Ops & Email</span>
            </button>
          </div>

          {activeTab !== "inbox" && activeTab !== "ops" && activeTab !== "jobs" && (
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search slug, owner, signer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-2 outline-none focus:border-indigo-500"
              />
            </div>
          )}
        </div>

        {/* Tab Content */}
        {activeTab === "inbox" && (
          <ContactInboxSection onRequestConfirm={setConfirmModal} onNotify={notify} />
        )}

        {activeTab === "jobs" && (
          <div className="space-y-6">
            <AdminJobsControl />
            <AdminApplicationsPanel />
          </div>
        )}

        {activeTab === "ops" && (
          <OpsAndEmailSection companies={companies} onRequestConfirm={setConfirmModal} />
        )}

        {activeTab === "projects" && (
          <div className="space-y-6">
            {/* Projects Directory */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <FolderKanban className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">All Client Projects</h2>
                    <p className="text-xs text-slate-500">
                      Manage status, access codes, team roster, and white-label branding
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Provision Agency</span>
                </button>
              </div>

              {loadingData ? (
                <p className="text-xs text-slate-500 py-8 text-center animate-pulse">
                  Loading projects...
                </p>
              ) : filteredProjects.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">No matching projects found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
                        <th className="py-2.5 pr-4">Project</th>
                        <th className="py-2.5 pr-4">Owner</th>
                        <th className="py-2.5 pr-4">Access Code</th>
                        <th className="py-2.5 pr-4">Branding</th>
                        <th className="py-2.5 pr-4">Reports</th>
                        <th className="py-2.5 text-right">Ops Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredProjects.map((p) => (
                        <React.Fragment key={p.slug}>
                          <tr className={`hover:bg-slate-50/70 ${p.isSuspended ? "bg-rose-50/30" : ""}`}>
                            <td className="py-3 pr-4">
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-slate-900">{p.name}</p>
                                {p.isSuspended && (
                                  <span
                                    title={p.suspensionReason || "Suspended"}
                                    className="text-[10px] font-bold uppercase bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded"
                                  >
                                    Suspended
                                  </span>
                                )}
                              </div>
                              <code className="text-[10px] text-slate-500">/{p.slug}</code>
                            </td>
                            <td className="py-3 pr-4">
                              <div className="flex items-center gap-1.5">
                                <span className="text-slate-700">{p.ownerEmail}</span>
                                {p.ownerEmail && (
                                  <button
                                    onClick={() => handleResetPassword(p.ownerEmail)}
                                    title="Reset owner password"
                                    className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                                  >
                                    <KeyRound className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="py-3 pr-4">
                              <code className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                                {p.accessCode || "------"}
                              </code>
                            </td>
                            <td className="py-3 pr-4">
                              {p.branding?.agencyName || p.branding?.logoUrl ? (
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full border border-slate-200"
                                    style={{ backgroundColor: p.branding?.accentColor || "#4f46e5" }}
                                  />
                                  <span>{p.branding?.agencyName || "Custom Logo"}</span>
                                </span>
                              ) : (
                                <span className="text-slate-400">Default TrussQA</span>
                              )}
                            </td>
                            <td className="py-3 pr-4 font-semibold text-slate-700">
                              {p.reportCount}
                            </td>
                            <td className="py-3 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  onClick={() =>
                                    setExpandedSlug(expandedSlug === p.slug ? null : p.slug)
                                  }
                                  className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer inline-flex items-center gap-0.5 text-[11px] font-semibold"
                                  title="Inspect & manage team"
                                >
                                  <Users className="w-3.5 h-3.5" />
                                  <span>{p.assignedDevelopers?.length || 0}</span>
                                  {expandedSlug === p.slug ? (
                                    <ChevronUp className="w-3 h-3" />
                                  ) : (
                                    <ChevronDown className="w-3 h-3" />
                                  )}
                                </button>
                                <button
                                  onClick={() => handleToggleSuspend(p.slug, p.isSuspended)}
                                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                                    p.isSuspended
                                      ? "text-emerald-600 hover:bg-emerald-50"
                                      : "text-amber-600 hover:bg-amber-50"
                                  }`}
                                  title={p.isSuspended ? "Reactivate project" : "Suspend project"}
                                >
                                  {p.isSuspended ? (
                                    <PlayCircle className="w-3.5 h-3.5" />
                                  ) : (
                                    <PauseCircle className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <a
                                  href={`/report/${p.slug}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                                  title="Open client report portal"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                                <button
                                  onClick={() => handleRegenCode(p.slug)}
                                  className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                                  title="Force-regenerate access code"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                </button>
                                {(p.branding?.agencyName || p.branding?.logoUrl) && (
                                  <button
                                    onClick={() => handleClearBranding(p.slug)}
                                    className="p-1.5 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition cursor-pointer"
                                    title="Clear custom branding"
                                  >
                                    <Palette className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button
                                  onClick={() => handleDeleteProject(p.slug)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                  title="Delete project permanently"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>

                          {expandedSlug === p.slug && (
                            <tr className="bg-slate-50/80">
                              <td colSpan={6} className="p-4 border-b border-slate-200">
                                <div className="space-y-3">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h4 className="text-xs font-bold text-slate-800">
                                      Team Roster — /{p.slug}
                                    </h4>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <input
                                        type="email"
                                        placeholder="dev@email.com"
                                        value={newDevEmail}
                                        onChange={(e) => setNewDevEmail(e.target.value)}
                                        className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-indigo-500"
                                      />
                                      <select
                                        value={newDevRole}
                                        onChange={(e) => setNewDevRole(e.target.value)}
                                        className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1.5 outline-none"
                                      >
                                        <option value="developer">Developer</option>
                                        <option value="agency_admin">Agency Admin</option>
                                      </select>
                                      <button
                                        type="button"
                                        disabled={teamBusy || !newDevEmail.trim()}
                                        onClick={() => handleAssignMember(p.slug)}
                                        className="inline-flex items-center gap-1 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition cursor-pointer disabled:opacity-50"
                                      >
                                        <UserPlus className="w-3.5 h-3.5" />
                                        <span>Assign</span>
                                      </button>
                                    </div>
                                  </div>

                                  {!p.assignedDevelopers?.length ? (
                                    <p className="text-xs text-slate-400">
                                      No extra developers assigned yet.
                                    </p>
                                  ) : (
                                    <div className="flex flex-wrap gap-2">
                                      {p.assignedDevelopers.map((dev) => (
                                        <div
                                          key={dev.email}
                                          className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                                        >
                                          <span className="font-semibold text-slate-800">
                                            {dev.email}
                                          </span>
                                          <span className="text-[10px] uppercase font-bold text-slate-400">
                                            {dev.role}
                                          </span>
                                          <button
                                            type="button"
                                            disabled={teamBusy}
                                            onClick={() => handleRemoveMember(p.slug, dev.email)}
                                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                            title="Remove from project"
                                          >
                                            <UserMinus className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Registered Agencies */}
            {companies.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Registered Agencies</h2>
                    <p className="text-xs text-slate-500">Provisioned studio accounts on TrussQA</p>
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {companies.map((comp) => (
                    <div
                      key={comp.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-sm text-slate-900">{comp.agencyName}</p>
                        <p className="text-slate-500 mt-0.5">{comp.email}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                          {comp.projectCount} projects
                        </span>
                        {comp.createdAt && (
                          <span className="text-slate-400">
                            {new Date(comp.createdAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === "audit" && (
          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Global Scope Sign-Off Ledger</h2>
                <p className="text-xs text-slate-500">
                  Verified digital authorizations across all TrussQA workspaces
                </p>
              </div>
            </div>

            {filteredAudits.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No signed-off scope expansions yet.
              </p>
            ) : (
              <div className="space-y-3">
                {filteredAudits.map((log) => (
                  <div
                    key={log.id}
                    className="border border-slate-200 rounded-xl p-4 text-xs space-y-2 bg-slate-50/40"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono bg-slate-200/70 text-slate-700 px-2 py-0.5 rounded mr-2">
                          /{log.projectId}
                        </span>
                        <span className="font-bold text-sm text-slate-900">{log.summary}</span>
                      </div>
                      <span className="font-black text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-lg">
                        {log.currency === "INR" ? "₹" : "$"}
                        {log.amount.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500">
                      <span>
                        Signed by <strong className="text-slate-800">{log.signerName}</strong> ({log.signerEmail})
                      </span>
                      <span>
                        {log.signedAt ? new Date(log.signedAt).toLocaleString() : ""}
                      </span>
                    </div>

                    {log.auditToken && (
                      <div className="font-mono text-[10px] text-indigo-700 bg-white border border-slate-200 rounded px-2 py-1 break-all">
                        SHA-256: {log.auditToken}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Provision Agency Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Provision New Agency</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCompany} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Agency / Studio Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CriskoCo"
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Owner Email *
                </label>
                <input
                  type="email"
                  required
                  placeholder="owner@agency.com"
                  value={newOwnerEmail}
                  onChange={(e) => setNewOwnerEmail(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Phone (Optional)
                </label>
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  value={newCompanyPhone}
                  onChange={(e) => setNewCompanyPhone(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="text-xs font-semibold text-slate-600 hover:bg-slate-100 px-4 py-2 rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingCompany}
                  className="text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition cursor-pointer disabled:opacity-60"
                >
                  {creatingCompany ? "Provisioning..." : "Create Agency"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global In-App Confirmation / Input Modal */}
      <ConfirmModal modal={confirmModal} onClose={() => setConfirmModal(null)} />
    </main>
  );
}