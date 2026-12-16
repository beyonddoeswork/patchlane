"use client";

import React, { useState, useRef, useEffect } from "react";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";

interface HoldToDeleteAccountProps {
  /** User's email or UID to identify the account on the server */
  userEmail: string;
  userId?: string;
  /** Optional callback after deletion succeeds (e.g., Firebase signOut + redirect) */
  onDeleted?: () => Promise<void> | void;
}

const HOLD_DURATION_MS = 10_000; // 10 seconds

export function HoldToDeleteAccount({
  userEmail,
  userId,
  onDeleted,
}: HoldToDeleteAccountProps) {
  const [progress, setProgress] = useState(0); // 0 to 100
  const [isHolding, setIsHolding] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);

  const cancelHold = () => {
    if (triggeredRef.current || isDeleting) return;
    setIsHolding(false);
    startTimeRef.current = null;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setProgress(0);
  };

  const executeDeletion = async () => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    setIsHolding(false);
    setIsDeleting(true);
    setError("");

    try {
      const res = await fetch("/api/account/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail, uid: userId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete account.");
      }

      if (onDeleted) {
        await onDeleted();
      } else {
        window.location.href = "/?account_deleted=true";
      }
    } catch (err: any) {
      triggeredRef.current = false;
      setIsDeleting(false);
      setProgress(0);
      setError(err.message || "Could not delete account. Please try again.");
    }
  };

  const startHold = () => {
    if (isDeleting || triggeredRef.current) return;
    setError("");
    setIsHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (!startTimeRef.current) return;
      const elapsed = now - startTimeRef.current;
      const pct = Math.min((elapsed / HOLD_DURATION_MS) * 100, 100);
      setProgress(pct);

      if (pct >= 100) {
        executeDeletion();
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const secondsLeft = Math.max(
    0,
    Math.ceil((HOLD_DURATION_MS * (1 - progress / 100)) / 1000)
  );

  return (
    <section className="bg-white border border-rose-200 rounded-2xl p-6 shadow-xs">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Delete Account</h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            Permanently delete your TrussQA workspace, all client projects, bug
            reports, and digital sign-off records. This action cannot be undone.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          {error}
        </div>
      )}

      <button
        type="button"
        disabled={isDeleting}
        onPointerDown={(e) => {
          if (e.button === 0 || e.pointerType !== "mouse") startHold();
        }}
        onPointerUp={cancelHold}
        onPointerLeave={cancelHold}
        onPointerCancel={cancelHold}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            startHold();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") {
            cancelHold();
          }
        }}
        onContextMenu={(e) => e.preventDefault()}
        className="relative w-full sm:w-auto min-w-[270px] overflow-hidden select-none rounded-xl border border-rose-300 bg-rose-50 px-5 py-3 text-xs sm:text-sm font-bold text-rose-700 transition hover:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40 disabled:opacity-70 cursor-pointer touch-none"
      >
        {/* Smooth Progress Fill Layer */}
        <span
          aria-hidden="true"
          style={{ width: `${progress}%` }}
          className="pointer-events-none absolute inset-y-0 left-0 bg-rose-600 transition-none"
        />

        {/* Button Label (turns white cleanly as the red fill sweeps across) */}
        <span
          className={`relative z-10 flex items-center justify-center gap-2 transition-colors duration-150 ${
            progress > 45 || isDeleting ? "text-white" : "text-rose-700"
          }`}
        >
          {isDeleting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Deleting Account...</span>
            </>
          ) : isHolding ? (
            <>
              <Trash2 className="w-4 h-4" />
              <span>Keep Holding ({secondsLeft}s)...</span>
            </>
          ) : (
            <>
              <Trash2 className="w-4 h-4" />
              <span>Hold for 10s to Delete Account</span>
            </>
          )}
        </span>
      </button>

      <p className="text-[11px] text-slate-400 mt-2.5">
        No typing required — press and hold the button continuously for 10 seconds to confirm. Releasing early cancels deletion.
      </p>
    </section>
  );
}