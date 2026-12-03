"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  id?: string;
  _id?: string;
  name?: string;
  companyName?: string;
  ownerEmail?: string;
  email?: string;
  projectCount?: number;
  projectsCount?: number;
  createdAt?: string;
}

function ContactInboxSection() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/contact", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Failed to load inbox:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const toggleReadStatus = async (msg: ContactMessage) => {
    const nextStatus = msg.status === "unread" ? "read" : "unread";
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, status: nextStatus } : m))
    );
    await fetch("/api/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: msg.id, status: nextStatus }),
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this message permanently?")) return;
    setMessages((prev) => prev.filter((m) => m.id !== id));
    await fetch(`/api/contact?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  };

  const unreadCount = messages.filter((m) => m.status === "unread").length;
  const visibleMessages =
    filter === "unread"
      ? messages.filter((m) => m.status === "unread")
      : messages;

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
              {unreadCount > 0 && (
                <span className="text-[11px] font-bold bg-indigo-600 text-white px-2 py-0.5 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Inquiries submitted via the public Contact page
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-slate-100 p-1 rounded-lg flex text-xs font-semibold">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                filter === "all"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              All ({messages.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("unread")}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                filter === "unread"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <button
            type="button"
            onClick={fetchMessages}
            className="text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-slate-500 py-8 text-center animate-pulse">
          Loading contact messages...
        </p>
      ) : visibleMessages.length === 0 ? (
        <div className="text-center py-10 text-slate-400">
          <Mail className="w-7 h-7 mx-auto mb-2 text-slate-300" />
          <p className="text-sm font-semibold text-slate-600">No messages found</p>
          <p className="text-xs mt-1">
            Submissions from the public Contact page will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleMessages.map((msg) => (
            <div
              key={msg.id}
              className={`border rounded-xl p-4 transition ${
                msg.status === "unread"
                  ? "bg-indigo-50/30 border-indigo-200"
                  : "bg-white border-slate-200"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{msg.name}</span>
                    <span className="text-xs text-slate-500">&lt;{msg.email}&gt;</span>
                    <span className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                      {msg.topic}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {msg.createdAt ? new Date(msg.createdAt).toLocaleString() : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${msg.email}?subject=${encodeURIComponent(
                      `Re: ${msg.topic} — Patchlanee`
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
                    title={msg.status === "unread" ? "Mark as read" : "Mark as unread"}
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
                    onClick={() => handleDelete(msg.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                    title="Delete message"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-wrap leading-relaxed bg-slate-50/80 border border-slate-100 rounded-lg p-3 mt-2">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<CompanyRecord[]>([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [companyError, setCompanyError] = useState("");
  const [activeTab, setActiveTab] = useState<"inbox" | "workspaces">("inbox");

  const fetchCompanies = async () => {
    setLoadingCompanies(true);
    setCompanyError("");
    try {
      const res = await fetch("/api/admin/companies", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setCompanies(data.companies || data.agencies || []);
      } else {
        setCompanyError(data.error || "Unable to load workspace directory.");
      }
    } catch {
      setCompanyError("Network error while loading workspaces.");
    } finally {
      setLoadingCompanies(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-600 selection:text-white">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-black text-2xl tracking-tight text-slate-900">
              Patchlanee<span className="text-indigo-600">.</span>
            </Link>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3 text-indigo-400" />
              <span>Admin Console</span>
            </span>
          </div>

          <Link
            href="/dashboard"
            className="text-xs font-semibold text-slate-600 hover:text-indigo-600 bg-slate-100 hover:bg-indigo-50 px-3.5 py-2 rounded-lg transition flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Agency Dashboard</span>
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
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
            onClick={() => setActiveTab("workspaces")}
            className={`inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-lg transition cursor-pointer ${
              activeTab === "workspaces"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Agency Workspaces ({companies.length})</span>
          </button>
        </div>

        {/* Active Tab Content */}
        {activeTab === "inbox" ? (
          <ContactInboxSection />
        ) : (
          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Registered Agencies</h2>
                  <p className="text-xs text-slate-500">
                    Active workspaces and owner accounts on Patchlanee
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={fetchCompanies}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>

            {companyError && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{companyError}</span>
              </div>
            )}

            {loadingCompanies ? (
              <p className="text-xs text-slate-500 py-8 text-center animate-pulse">
                Loading agency workspaces...
              </p>
            ) : companies.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <FolderKanban className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-semibold text-slate-600">No workspaces found</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {companies.map((comp, idx) => (
                  <div
                    key={comp.id || comp._id || idx}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        {comp.companyName || comp.name || "Unnamed Workspace"}
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        {comp.ownerEmail || comp.email || "No owner email"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                        {comp.projectCount ?? comp.projectsCount ?? 0} projects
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
            )}
          </section>
        )}
      </div>
    </main>
  );
}