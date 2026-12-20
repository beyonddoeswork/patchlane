"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Info, ShieldAlert } from "lucide-react";

interface PlatformStatus {
  bannerEnabled: boolean;
  bannerText: string;
  bannerTone: "info" | "warning" | "critical";
  readOnlyMode: boolean;
}

export function PlatformBanner() {
  const [status, setStatus] = useState<PlatformStatus | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/platform/status", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active) setStatus(data);
      } catch {
        // Silently skip if offline
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  if (!status || (!status.bannerEnabled && !status.readOnlyMode)) return null;

  const toneStyles =
    status.bannerTone === "critical" || status.readOnlyMode
      ? "bg-rose-600 text-white border-rose-700"
      : status.bannerTone === "warning"
      ? "bg-amber-500 text-white border-amber-600"
      : "bg-indigo-600 text-white border-indigo-700";

  const Icon =
    status.bannerTone === "critical" || status.readOnlyMode
      ? ShieldAlert
      : status.bannerTone === "warning"
      ? AlertTriangle
      : Info;

  return (
    <div className={`w-full border-b px-4 py-2 text-xs font-semibold ${toneStyles}`}>
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-2 text-center">
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>
          {status.readOnlyMode && (
            <strong className="uppercase tracking-wider mr-1.5 bg-black/20 px-1.5 py-0.5 rounded text-[10px]">
              Read-Only Mode
            </strong>
          )}
          {status.bannerText ||
            "TrussQA is currently in read-only maintenance mode. Viewing is available, and new changes are temporarily paused."}
        </span>
      </div>
    </div>
  );
}