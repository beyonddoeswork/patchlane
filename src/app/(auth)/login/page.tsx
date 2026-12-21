"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  ArrowLeft,
  KeyRound,
  Mail,
  Lock,
  CheckCircle2,
  AlertCircle,
  Building2,
  User,
  ShieldCheck,
  Copy,
  Check,
} from "lucide-react";
import { motion } from "framer-motion";

type LoginStep =
  | "credentials"
  | "2fa_verify"
  | "2fa_offer"
  | "2fa_setup"
  | "2fa_recovery";

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<"signin" | "register">("signin");
  const [step, setStep] = useState<LoginStep>("credentials");

  // Sign In / Register Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [fullName, setFullName] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // 2FA State
  const [authEmail, setAuthEmail] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState("");
  const [manualKey, setManualKey] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedRecovery, setCopiedRecovery] = useState(false);

  // Forgot password modal
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetStatus, setResetStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [resetErrorMsg, setResetErrorMsg] = useState("");

  const { login, logout } = useAuth();
  const router = useRouter();

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    try {
      if (activeTab === "signin") {
        await login(cleanEmail, password);
        setAuthEmail(cleanEmail);

        // Check if 2FA is enabled for this account
        try {
          const res = await fetch(`/api/auth/2fa?email=${encodeURIComponent(cleanEmail)}`, {
            cache: "no-store",
          });
          const data = await res.json();

          if (res.ok && data.enabled) {
            setTwoFactorCode("");
            setStep("2fa_verify");
            return;
          }
        } catch {
          // If 2FA check endpoint fails temporarily, still allow offer flow
        }

        // Offer optional 2FA setup
        setStep("2fa_offer");
      } else {
        if (!acceptedTerms) {
          setError("Please accept the Terms of Service, Privacy Policy, and EULA to create an account.");
          setLoading(false);
          return;
        }

        // 1. Create Firebase Auth account
        await createUserWithEmailAndPassword(auth, cleanEmail, password);

        // 2. Register agency & user details in MongoDB
        await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: cleanEmail,
            agencyName: agencyName.trim() || `${fullName}'s Studio`,
            displayName: fullName.trim() || cleanEmail.split("@")[0],
          }),
        });

        setAuthEmail(cleanEmail);
        setStep("2fa_offer");
      }
    } catch (err: any) {
      if (err.code === "auth/invalid-credential") {
        setError("Invalid email or password. You can reset your password below if needed.");
      } else if (err.code === "auth/email-already-in-use") {
        setError("An account with this email already exists. Please switch to Sign In.");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else {
        setError(err.message || "Authentication failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyTwoFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          email: authEmail,
          code: twoFactorCode.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.valid) {
        setError(data.error || "Invalid 2FA or recovery code. Please try again.");
        return;
      }

      router.push("/dashboard");
    } catch {
      setError("Network error while verifying 2FA code.");
    } finally {
      setLoading(false);
    }
  };

  const handleStartTwoFactorSetup = async () => {
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "setup",
          email: authEmail,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not start 2FA setup.");
        return;
      }

      setQrCodeDataUrl(data.qrCodeDataUrl);
      setManualKey(data.manualKey);
      setTwoFactorCode("");
      setStep("2fa_setup");
    } catch {
      setError("Network error while generating 2FA QR code.");
    } finally {
      setLoading(false);
    }
  };

  const handleEnableTwoFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "enable",
          email: authEmail,
          code: twoFactorCode.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.enabled) {
        setError(data.error || "Invalid 6-digit code. Check your authenticator app and try again.");
        return;
      }

      setRecoveryCodes(data.recoveryCodes || []);
      setStep("2fa_recovery");
    } catch {
      setError("Network error while enabling 2FA.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelTwoFactorVerify = async () => {
    await logout();
    setStep("credentials");
    setTwoFactorCode("");
    setError("");
  };

  const copyManualKey = () => {
    navigator.clipboard.writeText(manualKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const copyRecoveryCodes = () => {
    navigator.clipboard.writeText(recoveryCodes.join("\n"));
    setCopiedRecovery(true);
    setTimeout(() => setCopiedRecovery(false), 2000);
  };

  const handleSelfPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;

    setResetStatus("loading");
    setResetErrorMsg("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to dispatch reset email.");
      }

      setResetStatus("success");
    } catch (err: any) {
      setResetStatus("error");
      setResetErrorMsg(err.message || "Failed to dispatch reset email.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6 selection:bg-indigo-600 selection:text-white">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="font-black text-3xl tracking-tight text-slate-900 inline-block mb-3">
            TrussQA<span className="text-indigo-600">.</span>
          </Link>
          <h2 className="text-xl font-bold text-slate-900">
            {step === "2fa_verify"
              ? "Two-Factor Verification"
              : step === "2fa_offer"
              ? "Protect Your Agency Account"
              : step === "2fa_setup"
              ? "Set Up Authenticator App"
              : step === "2fa_recovery"
              ? "Save Your Recovery Codes"
              : activeTab === "signin"
              ? "Sign in to Agency Console"
              : "Register Your Web Agency"}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {step === "2fa_verify"
              ? `Enter the 6-digit code for ${authEmail}`
              : step === "2fa_offer"
              ? "Add an extra layer of security with 2FA before entering your dashboard"
              : step === "2fa_setup"
              ? "Scan this QR code with Google Authenticator, Authy, or 1Password"
              : step === "2fa_recovery"
              ? "Keep these one-time codes somewhere safe in case you lose your phone"
              : activeTab === "signin"
              ? "Access your client bug workspaces and developer assignments"
              : "Set up your studio and start accepting frictionless client bug tickets"}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl mb-4 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: CREDENTIALS */}
          {step === "credentials" && (
            <>
              <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("signin");
                    setError("");
                  }}
                  className={`flex-1 text-xs font-semibold py-2 rounded-lg transition cursor-pointer ${
                    activeTab === "signin"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("register");
                    setError("");
                  }}
                  className={`flex-1 text-xs font-semibold py-2 rounded-lg transition cursor-pointer ${
                    activeTab === "register"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Register Agency
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {activeTab === "register" && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Agency / Studio Name</label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. Pixelcraft Digital"
                          className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-600 bg-slate-50 focus:bg-white transition"
                          value={agencyName}
                          onChange={(e) => setAgencyName(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Your Full Name</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. Alex Morgan"
                          className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-600 bg-slate-50 focus:bg-white transition"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      placeholder="name@agency.com"
                      className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-600 bg-slate-50 focus:bg-white transition"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-slate-700">Password</label>
                    {activeTab === "signin" && (
                      <button
                        type="button"
                        onClick={() => {
                          setResetEmail(email);
                          setResetStatus("idle");
                          setShowForgotModal(true);
                        }}
                        className="text-xs text-indigo-600 hover:text-indigo-800 font-medium transition cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-600 bg-slate-50 focus:bg-white transition"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                {activeTab === "register" ? (
                  <label className="flex items-start gap-2.5 text-[11px] text-slate-600 leading-relaxed cursor-pointer select-none pt-1">
                    <input
                      type="checkbox"
                      required
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <span>
                      By creating an account, you agree to our{" "}
                      <Link href="/terms" target="_blank" className="text-indigo-600 font-semibold hover:underline">
                        Terms of Service
                      </Link>
                      ,{" "}
                      <Link href="/privacy" target="_blank" className="text-indigo-600 font-semibold hover:underline">
                        Privacy Policy
                      </Link>
                      , and{" "}
                      <Link href="/eula" target="_blank" className="text-indigo-600 font-semibold hover:underline">
                        EULA
                      </Link>
                      .
                    </span>
                  </label>
                ) : (
                  <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
                    By signing in, you agree to our{" "}
                    <Link href="/terms" target="_blank" className="text-indigo-600 font-semibold hover:underline">
                      Terms of Service
                    </Link>
                    ,{" "}
                    <Link href="/privacy" target="_blank" className="text-indigo-600 font-semibold hover:underline">
                      Privacy Policy
                    </Link>
                    , and{" "}
                    <Link href="/eula" target="_blank" className="text-indigo-600 font-semibold hover:underline">
                      EULA
                    </Link>
                    .
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || (activeTab === "register" && !acceptedTerms)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs py-2.5 rounded-lg transition shadow-xs cursor-pointer mt-2"
                >
                  {loading
                    ? activeTab === "signin"
                      ? "Signing in..."
                      : "Creating agency account..."
                    : activeTab === "signin"
                    ? "Sign In"
                    : "Create Agency Account"}
                </button>
              </form>

              <div className="mt-6 pt-4 border-t border-slate-100 text-center">
                {activeTab === "signin" ? (
                  <p className="text-xs text-slate-400">
                    New agency?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("register");
                        setError("");
                      }}
                      className="text-indigo-600 font-semibold hover:underline cursor-pointer"
                    >
                      Register here
                    </button>
                  </p>
                ) : (
                  <p className="text-xs text-slate-400">
                    Already registered?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("signin");
                        setError("");
                      }}
                      className="text-indigo-600 font-semibold hover:underline cursor-pointer"
                    >
                      Sign in
                    </button>
                  </p>
                )}
              </div>
            </>
          )}

          {/* STEP 2: 2FA CHALLENGE ON LOGIN */}
          {step === "2fa_verify" && (
            <form onSubmit={handleVerifyTwoFactor} className="space-y-4">
              <div className="flex justify-center mb-2">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 text-center">
                  6-Digit Authenticator Code (or Recovery Code)
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="123456"
                  className="w-full text-center font-mono text-base tracking-widest py-2.5 px-3 border border-slate-200 rounded-lg outline-none focus:border-indigo-600 bg-slate-50 focus:bg-white transition"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value.toUpperCase())}
                />
              </div>

              <button
                type="submit"
                disabled={loading || !twoFactorCode.trim()}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs py-2.5 rounded-lg transition cursor-pointer"
              >
                {loading ? "Verifying..." : "Verify & Continue"}
              </button>

              <button
                type="button"
                onClick={handleCancelTwoFactorVerify}
                className="w-full text-xs text-slate-500 hover:text-slate-800 py-2 transition cursor-pointer"
              >
                Use a different account
              </button>
            </form>
          )}

          {/* STEP 3: OPTIONAL 2FA OFFER */}
          {step === "2fa_offer" && (
            <div className="space-y-4 text-center">
              <div className="flex justify-center">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Signed in as <strong>{authEmail}</strong>. Enable Two-Factor Authentication (2FA) using an authenticator app to lock down your agency workspace and client sign-offs.
              </p>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleStartTwoFactorSetup}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs py-2.5 rounded-lg transition cursor-pointer"
                >
                  {loading ? "Preparing QR Code..." : "Enable 2FA Now"}
                </button>

                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs py-2.5 rounded-lg transition cursor-pointer"
                >
                  Skip for now → Go to Dashboard
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: QR CODE SETUP */}
          {step === "2fa_setup" && (
            <form onSubmit={handleEnableTwoFactor} className="space-y-4">
              {qrCodeDataUrl && (
                <div className="flex flex-col items-center gap-3">
                  <img
                    src={qrCodeDataUrl}
                    alt="2FA QR Code"
                    className="w-44 h-44 border border-slate-200 rounded-xl p-2 bg-white shadow-2xs"
                  />
                  <div className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 flex items-center justify-between gap-2">
                    <div className="overflow-hidden">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                        Manual Setup Key
                      </span>
                      <code className="text-[11px] font-mono text-slate-800 break-all">
                        {manualKey}
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={copyManualKey}
                      className="text-slate-500 hover:text-indigo-600 p-1.5 rounded-md hover:bg-slate-200/70 transition cursor-pointer shrink-0"
                      title="Copy manual key"
                    >
                      {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Enter the 6-digit code from your app to activate
                </label>
                <input
                  type="text"
                  required
                  placeholder="123456"
                  maxLength={6}
                  className="w-full text-center font-mono text-base tracking-widest py-2.5 px-3 border border-slate-200 rounded-lg outline-none focus:border-indigo-600 bg-slate-50 focus:bg-white transition"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ""))}
                />
              </div>

              <button
                type="submit"
                disabled={loading || twoFactorCode.length !== 6}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs py-2.5 rounded-lg transition cursor-pointer"
              >
                {loading ? "Activating 2FA..." : "Verify & Enable 2FA"}
              </button>

              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="w-full text-xs text-slate-500 hover:text-slate-800 py-1.5 transition cursor-pointer"
              >
                Cancel and go to Dashboard
              </button>
            </form>
          )}

          {/* STEP 5: BACKUP RECOVERY CODES */}
          {step === "2fa_recovery" && (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-xl flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  2FA is now active on <strong>{authEmail}</strong>. Save these one-time recovery codes in case you ever lose access to your authenticator app.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
                {recoveryCodes.map((code) => (
                  <code
                    key={code}
                    className="text-center font-mono text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-lg py-1.5"
                  >
                    {code}
                  </code>
                ))}
              </div>

              <button
                type="button"
                onClick={copyRecoveryCodes}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs py-2.5 rounded-lg transition cursor-pointer"
              >
                {copiedRecovery ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedRecovery ? "Recovery Codes Copied!" : "Copy All Recovery Codes"}</span>
              </button>

              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2.5 rounded-lg transition cursor-pointer"
              >
                I&apos;ve Saved Them → Go to Dashboard
              </button>
            </div>
          )}
        </div>

        <div className="text-center mt-6">
          <Link href="/" className="text-xs text-slate-500 hover:text-slate-800 inline-flex items-center gap-1.5 transition">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to TrussQA Home</span>
          </Link>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl border border-slate-200"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Reset Password</h3>
            </div>

            {resetStatus === "success" ? (
              <div className="space-y-3 py-2">
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-lg flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    If an account exists for <strong>{resetEmail}</strong>, a password reset link has been dispatched. Check your inbox and spam folder.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs py-2 rounded-lg transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSelfPasswordReset} className="space-y-3.5 mt-3">
                <p className="text-xs text-slate-500">
                  Enter your account email and we&apos;ll send you a password reset link.
                </p>

                {resetStatus === "error" && (
                  <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 p-2.5 rounded-lg">
                    {resetErrorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Your Email</label>
                  <input
                    type="email"
                    required
                    placeholder="name@agency.com"
                    className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="text-xs text-slate-600 px-3 py-2 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={resetStatus === "loading"}
                    className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50 cursor-pointer"
                  >
                    {resetStatus === "loading" ? "Sending..." : "Send Reset Link"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}