"use client";

import React, { useState, useEffect } from "react";
import {
  Mail,
  CheckCircle2,
  Circle,
  Trash2,
  RefreshCw,
  Reply,
  Inbox,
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

export function ContactInboxSection() {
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
    <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs mt-8">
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
              Inquiries submitted via patchlane-iota.vercel.app/contact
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
                      `Re: ${msg.topic} — Patchlane`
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