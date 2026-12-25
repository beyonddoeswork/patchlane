"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { getAuth, deleteUser } from "firebase/auth";
import { motion, AnimatePresence } from "framer-motion";
import { jsPDF } from "jspdf";
import { HoldToDeleteAccount } from "@/components/HoldToDeleteAccount";
import { PlatformBanner } from "@/components/PlatformBanner";
import { adminFetch } from "@/lib/adminFetch";
import {
  LogOut,
  ExternalLink,
  Smartphone,
  Layers,
  RefreshCw,
  Plus,
  Download,
  Trash2,
  Copy,
  Check,
  Users,
  UserPlus,
  ShieldCheck,
  UserX,
  MessageSquare,
  Send,
  KeyRound,
  Activity,
  FileCheck,
  DollarSign,
  Clock,
  CheckCircle2,
  Palette,
  AlertTriangle,
  AlertCircle,
  FileText,
  FileSpreadsheet,
  X,
} from "lucide-react";

interface ProjectMember {
  email: string;
  role: string;
}

interface ProjectBranding {
  agencyName?: string;
  logoUrl?: string;
  accentColor?: string;
}

interface Project {
  _id?: string;
  name: string;
  slug: string;
  accessCode?: string;
  ownerEmail?: string;
  currentUserRole?: "owner" | "agency_admin" | "developer";
  isSuspended?: boolean;
  suspensionReason?: string;
  assignedDevelopers?: ProjectMember[];
  branding?: ProjectBranding | null;
}

interface ChatMessage {
  id: string;
  senderEmail: string;
  senderName: string;
  senderColor: string;
  text: string;
  createdAt: string;
}

type ConfirmModalState = {
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: "danger" | "warning" | "primary";
  onConfirm: () => Promise<void> | void;
};

const getStatusStyles = (status: string) => {
  switch (status) {
    case "Open":
      return "bg-rose-50 text-rose-700 border-rose-300 focus:ring-rose-200";
    case "In Progress":
      return "bg-amber-50 text-amber-700 border-amber-300 focus:ring-amber-200";
    case "Fixed":
      return "bg-emerald-50 text-emerald-700 border-emerald-300 focus:ring-emerald-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-300 focus:ring-slate-200";
  }
};

const getClassificationStyles = (type: string) => {
  if (type === "Scope Expansion") {
    return "bg-blue-50 text-blue-700 border-blue-300 hover:bg-blue-100";
  }
  return "bg-purple-50 text-purple-700 border-purple-300 hover:bg-purple-100";
};

export default function Dashboard() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [isFetching, setIsFetching] = useState(false);

  const [displayName, setDisplayName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [avatarColor, setAvatarColor] = useState("#4f46e5");
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [showPasswordResetModal, setShowPasswordResetModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const [showBrandingModal, setShowBrandingModal] = useState(false);
  const [brandAgencyName, setBrandAgencyName] = useState("");
  const [brandLogoUrl, setBrandLogoUrl] = useState("");
  const [brandAccentColor, setBrandAccentColor] = useState("#4f46e5");
  const [isSavingBranding, setIsSavingBranding] = useState(false);

  const [showScopeModal, setShowScopeModal] = useState(false);
  const [selectedReportForScope, setSelectedReportForScope] = useState<any>(null);
  const [scopeAmount, setScopeAmount] = useState("");
  const [scopeCurrency, setScopeCurrency] = useState("INR");
  const [scopeHours, setScopeHours] = useState("");
  const [scopeNotes, setScopeNotes] = useState("");
  const [scopeClientEmail, setScopeClientEmail] = useState("");
  const [isDispatchingScope, setIsDispatchingScope] = useState(false);

  const [showAuditModal, setShowAuditModal] = useState(false);
  const [activeAuditRecord, setActiveAuditRecord] = useState<any>(null);

  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectSlug, setNewProjectSlug] = useState("");
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [checkingSlug, setCheckingSlug] = useState(false);

  const [inviteDevEmail, setInviteDevEmail] = useState("");
  const [inviteDevRole, setInviteDevRole] = useState("developer");

  const [memberToRemove, setMemberToRemove] = useState<string>("");
  const [removalReason, setRemovalReason] = useState("");
  const [isRemoving, setIsRemoving] = useState(false);

  const [targetMemberEmail, setTargetMemberEmail] = useState("");
  const [customNewPassword, setCustomNewPassword] = useState("");
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  const [isCreating, setIsCreating] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const [copyInviteSuccess, setCopyInviteSuccess] = useState(false);
  const [isRegeneratingCode, setIsRegeneratingCode] = useState(false);
  const [copyStatusSuccess, setCopyStatusSuccess] = useState(false);

  // In-app toast & confirmation modal state
  const [toast, setToast] = useState<{ type: "ok" | "err" | "info"; text: string } | null>(null);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const notify = (type: "ok" | "err" | "info", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 5500);
  };

  const superAdminList = (process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase());
  const isSuperAdmin = user?.email && superAdminList.includes(user.email.toLowerCase());

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!newProjectSlug.trim()) {
      setSlugAvailable(null);
      return;
    }

    const timer = setTimeout(async () => {
      setCheckingSlug(true);
      try {
        const res = await fetch(`/api/projects?checkSlug=${encodeURIComponent(newProjectSlug)}`);
        const data = await res.json();
        setSlugAvailable(data.available);
      } catch {
        setSlugAvailable(null);
      } finally {
        setCheckingSlug(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [newProjectSlug]);

  const loadProfile = useCallback(async () => {
    if (!user?.email) return;
    try {
      const res = await fetch(`/api/user/profile?email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      if (data.profile) {
        setDisplayName(data.profile.displayName);
        setJobTitle(data.profile.title);
        setAvatarColor(data.profile.avatarColor || "#4f46e5");
      }
    } catch (e) {
      console.error("Failed to load profile", e);
    }
  }, [user]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;

    setIsSavingProfile(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          displayName,
          title: jobTitle,
          avatarColor,
        }),
      });
      if (!res.ok) throw new Error("Could not update profile");
      setShowProfileModal(false);
      notify("ok", "Profile updated.");
    } catch (err: any) {
      notify("err", err.message || "Failed to update profile.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const openBrandingModal = () => {
    setBrandAgencyName(activeProject?.branding?.agencyName || "");
    setBrandLogoUrl(activeProject?.branding?.logoUrl || "");
    setBrandAccentColor(activeProject?.branding?.accentColor || "#4f46e5");
    setShowBrandingModal(true);
  };

  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !user?.email) return;

    setIsSavingBranding(true);
    try {
      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: activeProject.slug,
          ownerEmail: user.email,
          action: "update_branding",
          branding: {
            agencyName: brandAgencyName,
            logoUrl: brandLogoUrl,
            accentColor: brandAccentColor,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save branding");

      setActiveProject((prev) => (prev ? { ...prev, branding: data.branding } : null));
      setProjects((prev) =>
        prev.map((p) => (p.slug === activeProject.slug ? { ...p, branding: data.branding } : p))
      );
      setShowBrandingModal(false);
      notify("ok", "Agency branding saved.");
    } catch (err: any) {
      notify("err", err.message || "Could not save branding.");
    } finally {
      setIsSavingBranding(false);
    }
  };

  const loadProjects = useCallback(async () => {
    if (!user?.email) return;
    try {
      const res = await fetch(`/api/projects?ownerEmail=${encodeURIComponent(user.email)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (data.projects && data.projects.length > 0) {
        setProjects(data.projects);
        setActiveProject((prev) => {
          if (!prev) return data.projects[0];
          const refreshed = data.projects.find((p: Project) => p.slug === prev.slug);
          return refreshed || data.projects[0];
        });
      } else {
        setProjects([]);
        setActiveProject(null);
      }
    } catch (e) {
      console.error("Failed to load projects", e);
    }
  }, [user]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const fetchReports = useCallback(async () => {
    if (!activeProject?.slug) {
      setReports([]);
      return;
    }
    setIsFetching(true);
    try {
      const res = await fetch(`/api/reports?projectId=${encodeURIComponent(activeProject.slug)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (data.reports) {
        setReports(data.reports);
      }
    } catch (e) {
      console.error("Failed to fetch reports", e);
    } finally {
      setIsFetching(false);
    }
  }, [activeProject]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const fetchMessages = useCallback(async () => {
    if (!activeProject?.slug) return;
    try {
      const res = await fetch(
        `/api/projects/messages?projectSlug=${encodeURIComponent(activeProject.slug)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
      }
    } catch (e) {
      console.error("Failed to load team messages", e);
    }
  }, [activeProject]);

  useEffect(() => {
    if (activeProject && showChat) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 4000);
      return () => clearInterval(interval);
    }
  }, [activeProject, showChat, fetchMessages]);

  useEffect(() => {
    if (showChat) {
      chatScrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, showChat]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeProject?.slug || !user?.email) return;

    const currentText = chatInput;
    setChatInput("");
    setIsSendingMsg(true);

    try {
      const res = await fetch("/api/projects/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectSlug: activeProject.slug,
          senderEmail: user.email,
          text: currentText,
        }),
      });
      const data = await res.json();
      if (res.ok && data.message) {
        setMessages((prev) => [...prev, data.message]);
      }
    } catch (e) {
      console.error("Failed to send message", e);
    } finally {
      setIsSendingMsg(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email || !newProjectName) return;

    setIsCreating(true);
    const generatedSlug = (newProjectSlug || newProjectName)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newProjectName,
          slug: generatedSlug,
          ownerEmail: user.email,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setShowCreateModal(false);
      setNewProjectName("");
      setNewProjectSlug("");
      setSlugAvailable(null);
      await loadProjects();
      setActiveProject(data.project);
      notify("ok", `Project "${data.project?.name || newProjectName}" created.`);
    } catch (err: any) {
      notify("err", err.message || "Could not create project.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleInviteDeveloper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !inviteDevEmail) return;

    setIsInviting(true);
    try {
      const res = await adminFetch("/api/admin/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assign_member",
          projectSlug: activeProject.slug,
          developerEmail: inviteDevEmail,
          role: inviteDevRole,
        }),
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error(`Server returned status ${res.status}.`);
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to assign developer");

      setShowInviteModal(false);
      const invitedEmail = inviteDevEmail;
      setInviteDevEmail("");
      await loadProjects();

      if (data.userProvisioned && data.temporaryPassword) {
        notify(
          "ok",
          `Invited ${invitedEmail}. Temp password: ${data.temporaryPassword} (emailed to developer).`
        );
      } else {
        notify("ok", `${invitedEmail} has been added to ${activeProject.name}.`);
      }
    } catch (err: any) {
      notify("err", err.message || "Could not assign developer.");
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemoveDeveloper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !memberToRemove) return;

    setIsRemoving(true);
    try {
      const res = await adminFetch("/api/admin/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "remove_member",
          projectSlug: activeProject.slug,
          developerEmail: memberToRemove,
          reason: removalReason,
        }),
      });

      if (!res.ok) throw new Error("Failed to remove developer");

      setShowRemoveModal(false);
      setRemovalReason("");
      setMemberToRemove("");
      await loadProjects();
      notify("ok", "Developer removed and notified via email.");
    } catch (err: any) {
      notify("err", err.message || "Could not remove member.");
    } finally {
      setIsRemoving(false);
    }
  };

  const handleManagerPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetMemberEmail) return;

    setIsResettingPassword(true);
    try {
      const res = await adminFetch("/api/admin/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset_password",
          targetEmail: targetMemberEmail,
          customPassword: customNewPassword || undefined,
          resetBy: `${user?.email} (Project Lead)`,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset password");

      setShowPasswordResetModal(false);
      setCustomNewPassword("");
      notify(
        "ok",
        `Password reset for ${targetMemberEmail}. New password: ${data.newPassword}`
      );
    } catch (err: any) {
      notify("err", err.message || "Failed to reset password.");
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleDeleteProject = () => {
    if (!activeProject || !user?.email) return;
    const projectToDelete = activeProject;
    const ownerEmail = user.email;

    setConfirmModal({
      title: `Delete "${projectToDelete.name}"?`,
      description:
        "All associated tickets, messages, and the URL slug will be permanently deleted and freed.",
      confirmLabel: "Delete Project",
      tone: "danger",
      onConfirm: async () => {
        try {
          const res = await fetch(
            `/api/projects?slug=${encodeURIComponent(
              projectToDelete.slug
            )}&ownerEmail=${encodeURIComponent(ownerEmail)}`,
            { method: "DELETE" }
          );
          if (!res.ok) throw new Error("Failed to delete project");

          const remaining = projects.filter((p) => p.slug !== projectToDelete.slug);
          setProjects(remaining);
          setActiveProject(remaining.length > 0 ? remaining[0] : null);
          notify("ok", `Project "${projectToDelete.name}" deleted.`);
        } catch (err: any) {
          notify("err", err.message || "Failed to delete project.");
        }
      },
    });
  };

  const copyInviteWithCode = () => {
    if (!activeProject) return;
    const link = `${window.location.origin}/report/${activeProject.slug}`;
    const code = activeProject.accessCode || "N/A";
    const shareText = `Submit feedback for ${activeProject.name}:\nLink: ${link}\nAccess Code: ${code}`;
    navigator.clipboard.writeText(shareText);
    setCopyInviteSuccess(true);
    setTimeout(() => setCopyInviteSuccess(false), 2500);
  };

  const handleRegenerateCode = () => {
    if (!activeProject || !user?.email) return;
    const slug = activeProject.slug;
    const ownerEmail = user.email;

    setConfirmModal({
      title: "Regenerate access code?",
      description:
        "The old client access code will stop working immediately. Anyone using it will need the new code.",
      confirmLabel: "Regenerate Code",
      tone: "warning",
      onConfirm: async () => {
        setIsRegeneratingCode(true);
        try {
          const res = await fetch("/api/projects", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              slug,
              ownerEmail,
              action: "regenerate_code",
            }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Failed to regenerate code");

          setActiveProject((prev) =>
            prev ? { ...prev, accessCode: data.accessCode } : null
          );
          setProjects((prev) =>
            prev.map((p) =>
              p.slug === slug ? { ...p, accessCode: data.accessCode } : p
            )
          );
          notify("ok", `New access code: ${data.accessCode}`);
        } catch (err: any) {
          notify("err", err.message || "Could not regenerate code.");
        } finally {
          setIsRegeneratingCode(false);
        }
      },
    });
  };

  const copyStatusLink = () => {
    if (!activeProject) return;
    const link = `${window.location.origin}/report/${activeProject.slug}/status`;
    navigator.clipboard.writeText(link);
    setCopyStatusSuccess(true);
    setTimeout(() => setCopyStatusSuccess(false), 2000);
  };

  const getFormattedReportRows = () => {
    return reports.map((r, idx) => {
      const s = r.scopeApproval?.signOff;
      const sName = s
        ? s.clientName || s.signerName || s.name || s.signedBy || "Not recorded"
        : "";
      const sEmail = s
        ? s.clientEmail || s.signerEmail || s.email || "Not recorded"
        : "";
      const sDate = s?.signedAt ? new Date(s.signedAt).toLocaleString() : "";
      const sToken = s ? s.auditToken || s.hash || "N/A" : "";

      return {
        index: idx + 1,
        classification: r.classification || "Defect",
        summary: r.summary || "",
        status: r.status || "Open",
        url: r.url || "N/A",
        expected: r.expected || "N/A",
        actual: r.actual || "N/A",
        clientEmail: r.clientEmail || "Anonymous",
        signOff: s
          ? `Approved by ${sName} (${sEmail}) on ${sDate} (Hash: ${sToken})`
          : "N/A",
        screen: r.clientMeta
          ? `${r.clientMeta.screenResolution} (${r.clientMeta.viewport})`
          : "N/A",
        screenshot: r.attachmentUrl || "N/A",
      };
    });
  };

  const openExportModal = () => {
    if (!activeProject || reports.length === 0) {
      notify("info", "No reports available to download yet.");
      return;
    }
    setShowExportModal(true);
  };

  const exportAsMarkdown = () => {
    if (!activeProject || reports.length === 0) return;

    let markdown = `# Acceptance & Feedback Report: ${activeProject.name}\n`;
    markdown += `Generated on: ${new Date().toLocaleString()}\n`;
    markdown += `Total Items Logged: ${reports.length}\n\n---\n\n`;

    getFormattedReportRows().forEach((r) => {
      markdown += `### ${r.index}. [${r.classification.toUpperCase()}] - ${r.summary}\n`;
      markdown += `- **Status**: ${r.status}\n`;
      markdown += `- **URL / Location**: ${r.url}\n`;
      markdown += `- **Expected**: ${r.expected}\n`;
      markdown += `- **Actual**: ${r.actual}\n`;
      markdown += `- **Submitted By**: ${r.clientEmail}\n`;
      if (r.signOff !== "N/A") {
        markdown += `- **Scope Sign-off**: ${r.signOff}\n`;
      }
      if (r.screen !== "N/A") {
        markdown += `- **Client Specs**: ${r.screen}\n`;
      }
      if (r.screenshot !== "N/A") {
        markdown += `- **Screenshot Proof**: ${r.screenshot}\n`;
      }
      markdown += `\n`;
    });

    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${activeProject.slug}-acceptance-report.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportModal(false);
    notify("ok", "Markdown (.md) report downloaded.");
  };

  const exportAsExcel = () => {
    if (!activeProject || reports.length === 0) return;

    const headers = [
      "#",
      "Type",
      "Summary",
      "Status",
      "URL / Location",
      "Expected",
      "Actual",
      "Submitted By",
      "Scope Sign-off",
      "Client Specs",
      "Screenshot URL",
    ];

    const escapeCsv = (val: string | number) => {
      const str = String(val ?? "").replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = getFormattedReportRows().map((r) => [
      r.index,
      r.classification,
      r.summary,
      r.status,
      r.url,
      r.expected,
      r.actual,
      r.clientEmail,
      r.signOff,
      r.screen,
      r.screenshot,
    ]);

    const csvContent =
      "\uFEFF" +
      [
        headers.map(escapeCsv).join(","),
        ...rows.map((row) => row.map(escapeCsv).join(",")),
      ].join("\r\n");

    const blob = new Blob([csvContent], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${activeProject.slug}-acceptance-report.xlsx`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportModal(false);
    notify("ok", "Spreadsheet (.xlsx) report downloaded.");
  };

  const exportAsPdf = async () => {
    if (!activeProject || reports.length === 0) return;

    notify("info", "Generating PDF report with screenshots...");
    setShowExportModal(false);

    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 14;
    const contentWidth = pageWidth - margin * 2;

    const agencyName = activeProject.branding?.agencyName?.trim() || activeProject.name;
    const brandTitle = `TrussQA x ${agencyName}`;
    const accentHex = activeProject.branding?.accentColor || "#4f46e5";

    const hexToRgb = (hex: string): [number, number, number] => {
      const clean = hex.replace("#", "");
      if (clean.length !== 6) return [79, 70, 229];
      return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16),
      ];
    };
    const [ar, ag, ab] = hexToRgb(accentHex);

    // Subtle diagonal "PATCHLANE" watermark in background
    const drawWatermark = () => {
      doc.saveGraphicsState();
      doc.setTextColor(226, 232, 240);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(46);
      doc.text("PATCHLANE", pageWidth / 2, pageHeight / 2, {
        align: "center",
        angle: 45,
      });
      doc.restoreGraphicsState();
    };

    // Load external image URL into a data URL for embedding
    const loadImageAsDataUrl = async (
      url: string
    ): Promise<{ dataUrl: string; format: string } | null> => {
      try {
        const res = await fetch(url, { mode: "cors" });
        if (!res.ok) return null;
        const blob = await res.blob();
        const format = blob.type.includes("png") ? "PNG" : "JPEG";
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        return { dataUrl, format };
      } catch {
        return null;
      }
    };

    // Stats for top header
    const openCount = reports.filter((r) => (r.status || "Open") === "Open").length;
    const inProgressCount = reports.filter((r) => r.status === "In Progress").length;
    const fixedCount = reports.filter((r) => r.status === "Fixed").length;
    const scopeCount = reports.filter((r) => r.classification === "Scope Expansion").length;

    drawWatermark();

    // Top Header Banner
    doc.setFillColor(ar, ag, ab);
    doc.rect(0, 0, pageWidth, 28, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(brandTitle, margin, 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      `Acceptance & QA Report  |  Project: ${activeProject.name} (${activeProject.slug})`,
      margin,
      19
    );
    doc.text(`Generated: ${new Date().toLocaleString()}`, margin, 24);

    let y = 36;

    // Important Summary Box at Top
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, 18, 2, 2, "FD");

    const stats = [
      { label: "Total Items", value: String(reports.length) },
      { label: "Open", value: String(openCount) },
      { label: "In Progress", value: String(inProgressCount) },
      { label: "Fixed", value: String(fixedCount) },
      { label: "Scope Expansions", value: String(scopeCount) },
    ];
    const colW = contentWidth / stats.length;
    stats.forEach((s, i) => {
      const x = margin + i * colW + 4;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text(s.value, x, y + 8);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(s.label, x, y + 13.5);
    });

    y += 26;

    const ensureSpace = (neededHeight: number) => {
      if (y + neededHeight > pageHeight - 16) {
        doc.addPage();
        drawWatermark();
        y = 18;
      }
    };

    // Detailed Reports Loop
    for (let i = 0; i < reports.length; i++) {
      const r = reports[i];
      const isScope = r.classification === "Scope Expansion";
      const s = r.scopeApproval?.signOff;

      const expectedLines = doc.splitTextToSize(r.expected || "N/A", contentWidth - 10);
      const actualLines = doc.splitTextToSize(r.actual || "N/A", contentWidth - 10);
      const summaryLines = doc.splitTextToSize(
        `${i + 1}. ${r.summary || "Untitled Report"}`,
        contentWidth - 40
      );

      const estimatedTextHeight =
        26 +
        summaryLines.length * 5 +
        expectedLines.length * 4 +
        actualLines.length * 4 +
        (s ? 12 : 0);

      ensureSpace(estimatedTextHeight);

      // Card header line
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.3);
      doc.line(margin, y, pageWidth - margin, y);
      y += 5;

      // Classification badge
      if (isScope) {
        doc.setFillColor(219, 234, 254);
        doc.setTextColor(29, 78, 216);
      } else {
        doc.setFillColor(243, 232, 255);
        doc.setTextColor(107, 33, 168);
      }
      doc.roundedRect(margin, y - 3.5, 34, 5.5, 1, 1, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.text(isScope ? "SCOPE EXPANSION" : "DEFECT (WARRANTY)", margin + 2, y);

      // Status pill
      doc.setTextColor(51, 65, 85);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.text(`Status: ${r.status || "Open"}`, pageWidth - margin, y, { align: "right" });
      y += 6;

      // Summary Title
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(summaryLines, margin, y);
      y += summaryLines.length * 5 + 1;

      // Client Metadata
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `URL / Page: ${r.url || "General"}   |   Submitted by: ${r.clientEmail || "Anonymous"}`,
        margin,
        y
      );
      y += 4.5;

      if (r.clientMeta) {
        doc.text(
          `Device Screen: ${r.clientMeta.screenResolution || "N/A"} (${r.clientMeta.viewport || "N/A"})`,
          margin,
          y
        );
        y += 5;
      }

      // Expected Behavior
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text("Expected (Client Note):", margin + 2, y);
      y += 4;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(30, 41, 59);
      doc.text(expectedLines, margin + 2, y);
      y += expectedLines.length * 4 + 3;

      // Actual Behavior
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text("Actual (Client Note):", margin + 2, y);
      y += 4;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(30, 41, 59);
      doc.text(actualLines, margin + 2, y);
      y += actualLines.length * 4 + 3;

      // Scope Sign-off details if present
      if (s) {
        const sName = s.clientName || s.signerName || s.name || s.signedBy || "Recorded";
        const sEmail = s.clientEmail || s.signerEmail || s.email || "";
        const sDate = s.signedAt ? new Date(s.signedAt).toLocaleString() : "";
        doc.setFillColor(236, 253, 245);
        doc.roundedRect(margin, y - 2, contentWidth, 10, 1, 1, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(6, 95, 70);
        doc.text(
          `Scope Sign-Off: Approved by ${sName}${sEmail ? ` (${sEmail})` : ""}${sDate ? ` on ${sDate}` : ""}`,
          margin + 2,
          y + 2.5
        );
        if (s.auditToken || s.hash) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(6.5);
          doc.text(`Audit Hash: ${s.auditToken || s.hash}`, margin + 2, y + 6.5);
        }
        y += 12;
      }

      // Embedded Screenshot (if attached by client)
      if (r.attachmentUrl) {
        ensureSpace(62);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        doc.text("Attached Client Screenshot:", margin + 2, y);
        y += 3;

        const img = await loadImageAsDataUrl(r.attachmentUrl);
        if (img) {
          try {
            doc.addImage(img.dataUrl, img.format, margin + 2, y, 85, 50, undefined, "FAST");
            y += 53;
          } catch {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(7.5);
            doc.setTextColor(79, 70, 229);
            doc.textWithLink("View Screenshot Link", margin + 2, y + 3, {
              url: r.attachmentUrl,
            });
            y += 7;
          }
        } else {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(7.5);
          doc.setTextColor(79, 70, 229);
          doc.textWithLink(r.attachmentUrl, margin + 2, y + 3, { url: r.attachmentUrl });
          y += 7;
        }
      }

      y += 6;
    }

    // Footer with page numbers on every page
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text(`Powered by Patchlane  •  ${brandTitle}`, margin, pageHeight - 8);
      doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 8, {
        align: "right",
      });
    }

    doc.save(`${activeProject.slug}-acceptance-report.pdf`);
    notify("ok", "PDF downloaded directly.");
  };

  const updateStatus = async (reportId: string, status: string) => {
    setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
    await fetch("/api/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId, status }),
    });
  };

  const toggleWorkType = async (report: any) => {
    if (report.classification === "Defect") {
      setSelectedReportForScope(report);
      setScopeClientEmail(report.clientEmail || "");
      setScopeAmount(report.scopeApproval?.estimate?.amount || "");
      setScopeCurrency(report.scopeApproval?.estimate?.currency || "INR");
      setScopeHours(report.scopeApproval?.estimate?.hoursEstimate || "");
      setScopeNotes(report.scopeApproval?.estimate?.developerNotes || "");
      setShowScopeModal(true);
    } else {
      setReports((prev) =>
        prev.map((r) =>
          r.id === report.id
            ? {
                ...r,
                classification: "Defect",
                scopeApproval: { isBillable: false, approvalStatus: "none" },
              }
            : r
        )
      );
      await fetch("/api/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId: report.id, classification: "Defect" }),
      });
    }
  };

  const handleSendScopeQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportForScope || !scopeAmount || !scopeClientEmail) return;

    setIsDispatchingScope(true);
    try {
      const res = await fetch("/api/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: selectedReportForScope.id,
          classification: "Scope Expansion",
          requestApproval: true,
          amount: scopeAmount,
          currency: scopeCurrency,
          hours: scopeHours || undefined,
          developerNotes: scopeNotes,
          clientEmail: scopeClientEmail,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to dispatch scope authorization request");

      setShowScopeModal(false);
      await fetchReports();
      notify("ok", `Scope authorization quote emailed to ${scopeClientEmail}.`);
    } catch (err: any) {
      notify("err", err.message || "Failed to dispatch scope authorization.");
    } finally {
      setIsDispatchingScope(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-sm text-slate-500 animate-pulse">Loading TrussQA Console...</p>
      </div>
    );
  }

  const isProjectManager =
    activeProject?.currentUserRole === "owner" || activeProject?.currentUserRole === "agency_admin";

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col relative overflow-x-hidden">
      {/* In-app Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-[70] max-w-sm">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-xs font-semibold ${
              toast.type === "ok"
                ? "bg-white border-emerald-200 text-emerald-700"
                : toast.type === "err"
                ? "bg-white border-rose-200 text-rose-600"
                : "bg-white border-indigo-200 text-indigo-700"
            }`}
          >
            {toast.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : toast.type === "err" ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span className="break-words">{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-2 text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <PlatformBanner />
      <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <div className="h-5 w-px bg-slate-200 hidden sm:block" />

          <button
            onClick={() => setShowProfileModal(true)}
            className="flex items-center gap-2.5 p-1 hover:bg-slate-50 rounded-lg transition text-left cursor-pointer"
            title="Edit profile & account settings"
          >
            <div
              className="w-7 h-7 rounded-full text-white font-bold text-xs flex items-center justify-center shadow-2xs"
              style={{ backgroundColor: avatarColor }}
            >
              {(displayName || user.email || "U")[0].toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-900">
                  {displayName || user.email?.split("@")[0]}
                </span>
                {activeProject?.currentUserRole && (
                  <span className="text-[9px] uppercase font-bold bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.2 rounded">
                    {activeProject.currentUserRole}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 leading-none">{jobTitle || user.email}</p>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {activeProject && (
            <button
              onClick={() => setShowChat((prev) => !prev)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition flex items-center gap-1.5 cursor-pointer ${
                showChat
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Project Chat</span>
            </button>
          )}

          {isSuperAdmin && (
            <Link
              href="/admin"
              className="text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-lg transition flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">Website Ops</span>
            </Link>
          )}

          <button
            onClick={() => logout()}
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1.5 p-1.5 rounded transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="bg-white border-b border-slate-200 px-6 py-3 shadow-xs">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Project:
            </span>
            {projects.length > 0 ? (
              <select
                value={activeProject?.slug || ""}
                onChange={(e) => {
                  const sel = projects.find((p) => p.slug === e.target.value);
                  if (sel) setActiveProject(sel);
                }}
                className="text-xs font-semibold text-slate-800 bg-slate-100 border border-slate-200 rounded-lg px-3 py-1.5 outline-none cursor-pointer"
              >
                {projects.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name} ({p.slug}){p.isSuspended ? " — Suspended" : ""}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-xs text-slate-400 italic">No accessible projects</span>
            )}

            <button
              onClick={() => {
                setNewProjectName("");
                setNewProjectSlug("");
                setSlugAvailable(null);
                setShowCreateModal(true);
              }}
              className="inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium px-2.5 py-1.5 rounded-lg border border-indigo-200 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Project</span>
            </button>
          </div>

          {activeProject && (
            <div className="flex items-center flex-wrap gap-2">
              {isProjectManager && (
                <>
                  <button
                    onClick={() => setShowInviteModal(true)}
                    className="inline-flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-3 py-1.5 rounded-lg transition cursor-pointer shadow-xs"
                    title="Add developer teammates to this project"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Add Developer</span>
                  </button>

                  <button
                    onClick={() => setShowTeamModal(true)}
                    className="inline-flex items-center gap-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-3 py-1.5 rounded-lg border border-slate-200 transition cursor-pointer"
                    title="Manage team, reset passwords and remove members"
                  >
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    <span>Manage Team</span>
                  </button>

                  <button
                    onClick={openBrandingModal}
                    className="inline-flex items-center gap-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-3 py-1.5 rounded-lg border border-slate-200 transition cursor-pointer"
                    title="Customize agency logo, name, and accent color for client pages"
                  >
                    <Palette className="w-3.5 h-3.5 text-slate-500" />
                    <span>Branding</span>
                  </button>
                </>
              )}

              <div className="inline-flex items-center rounded-lg border border-indigo-200 bg-indigo-50/70 overflow-hidden">
                <div className="px-2.5 py-1.5 flex items-center gap-1.5 text-xs">
                  <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="text-slate-500 font-medium hidden md:inline">Code:</span>
                  <code className="font-mono font-bold text-indigo-700 tracking-wider">
                    {activeProject.accessCode || "------"}
                  </code>
                </div>

                <button
                  onClick={copyInviteWithCode}
                  className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium flex items-center gap-1 transition cursor-pointer"
                  title="Copy portal URL and Access Code together"
                >
                  {copyInviteSuccess ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copyInviteSuccess ? "Copied Invite!" : "Copy Link + Code"}</span>
                </button>

                {isProjectManager && (
                  <button
                    onClick={handleRegenerateCode}
                    disabled={isRegeneratingCode}
                    className="px-2 py-1.5 text-indigo-600 hover:bg-indigo-100 border-l border-indigo-200 transition cursor-pointer disabled:opacity-50"
                    title="Generate new access code"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRegeneratingCode ? "animate-spin" : ""}`} />
                  </button>
                )}
              </div>

              <a
                href={`/report/${activeProject.slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 p-1.5"
                title="Open client report page in new tab"
              >
                <ExternalLink className="w-4 h-4" />
              </a>

              <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 overflow-hidden">
                <a
                  href={`/report/${activeProject.slug}/status`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs hover:bg-slate-200 text-slate-700 px-3 py-1.5 font-medium transition cursor-pointer"
                  title="View public client status board"
                >
                  <Activity className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Client Status</span>
                </a>
                <button
                  onClick={copyStatusLink}
                  className="px-2 py-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 border-l border-slate-200 transition cursor-pointer"
                  title="Copy client status link to clipboard"
                >
                  {copyStatusSuccess ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>

              <button
                onClick={openExportModal}
                className="inline-flex items-center gap-1.5 text-xs bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg font-medium transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Report</span>
              </button>

              {activeProject.currentUserRole === "owner" && (
                <button
                  onClick={handleDeleteProject}
                  className="inline-flex items-center gap-1.5 text-xs bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 p-1.5 rounded-lg transition cursor-pointer"
                  title="Delete project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <main className="max-w-6xl w-full mx-auto p-6 flex-1 transition-all">
          {activeProject?.isSuspended && (
            <div className="mb-5 p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-rose-900">
                    This project has been suspended
                  </p>
                  <p className="text-xs text-rose-700 leading-relaxed">
                    {activeProject.suspensionReason
                      ? `Reason: ${activeProject.suspensionReason}`
                      : "Access to this workspace's client portal is temporarily paused."}{" "}
                    Please contact TrussQA to resolve this and restore access.
                  </p>
                </div>
              </div>
              <Link
                href="/contact"
                className="text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg transition shrink-0"
              >
                Contact TrussQA
              </Link>
            </div>
          )}

          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-base font-semibold text-slate-800">
                {activeProject ? `Reports for ${activeProject.name}` : "Workspace"} ({reports.length})
              </h2>
            </div>
            {activeProject && (
              <button
                onClick={fetchReports}
                disabled={isFetching}
                className="text-xs text-slate-500 hover:text-slate-800 p-1.5 rounded hover:bg-white transition flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-indigo-600" : ""}`} />
                <span>Refresh</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4">
            <AnimatePresence>
              {reports.map((report) => {
                const isBillable = report.classification === "Scope Expansion";
                const approvalState = report.scopeApproval?.approvalStatus || "none";
                const isApproved = approvalState === "approved";
                const isPending = approvalState === "pending_review";

                return (
                  <motion.div
                    key={report.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
                      <div>
                        <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded mr-2">
                          {report.url || "General"}
                        </span>
                        <span className="font-semibold text-slate-900 text-sm">{report.summary}</span>
                        {report.clientEmail && (
                          <span className="text-xs text-slate-400 ml-2">from {report.clientEmail}</span>
                        )}
                      </div>

                      <div className="flex items-center flex-wrap gap-2">
                        <select
                          value={report.status || "Open"}
                          onChange={(e) => updateStatus(report.id, e.target.value)}
                          className={`text-xs font-medium border rounded-lg px-2.5 py-1 outline-none cursor-pointer transition shadow-xs ${getStatusStyles(
                            report.status || "Open"
                          )}`}
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Fixed">Fixed</option>
                        </select>

                        <button
                          onClick={() => toggleWorkType(report)}
                          className={`text-xs font-medium px-3 py-1 rounded-lg border transition shadow-xs cursor-pointer ${getClassificationStyles(
                            report.classification
                          )}`}
                        >
                          {isBillable ? "Scope Expansion (Billable)" : "Defect (Warranty)"}
                        </button>

                        {isBillable && (
                          <>
                            {isApproved ? (
                              <button
                                onClick={() => {
                                  setActiveAuditRecord(report.scopeApproval.signOff);
                                  setShowAuditModal(true);
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition cursor-pointer"
                                title="Click to inspect digital signature audit proof"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>
                                  Authorized (
                                  {report.scopeApproval?.estimate?.currency === "INR" ? "₹" : "$"}
                                  {report.scopeApproval?.estimate?.amount})
                                </span>
                              </button>
                            ) : isPending ? (
                              <button
                                onClick={() => {
                                  setSelectedReportForScope(report);
                                  setScopeClientEmail(report.clientEmail || "");
                                  setScopeAmount(report.scopeApproval?.estimate?.amount || "");
                                  setScopeCurrency(report.scopeApproval?.estimate?.currency || "INR");
                                  setScopeHours(report.scopeApproval?.estimate?.hoursEstimate || "");
                                  setScopeNotes(report.scopeApproval?.estimate?.developerNotes || "");
                                  setShowScopeModal(true);
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 hover:bg-amber-100 px-2.5 py-1 rounded-lg transition cursor-pointer"
                                title="Re-quote or resend authorization link"
                              >
                                <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                                <span>Pending Sign-Off</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setSelectedReportForScope(report);
                                  setScopeClientEmail(report.clientEmail || "");
                                  setScopeAmount("");
                                  setScopeCurrency("INR");
                                  setScopeHours("");
                                  setScopeNotes("");
                                  setShowScopeModal(true);
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition cursor-pointer"
                              >
                                <FileCheck className="w-3.5 h-3.5 text-indigo-600" />
                                <span>Dispatch Quote</span>
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-3 text-xs text-slate-600">
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <span className="font-semibold text-slate-700 block mb-1">Expected:</span>
                        <p className="whitespace-pre-wrap">{report.expected || "N/A"}</p>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <span className="font-semibold text-slate-700 block mb-1">Actual:</span>
                        <p className="whitespace-pre-wrap">{report.actual || "N/A"}</p>
                      </div>
                    </div>

                    {isBillable && report.scopeApproval?.estimate && (
                      <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 text-xs text-slate-700 mb-3 space-y-1">
                        <div className="flex items-center justify-between font-semibold">
                          <span className="text-blue-900 flex items-center gap-1">
                            <DollarSign className="w-3.5 h-3.5 text-blue-600" />
                            Quoted Fee: {report.scopeApproval.estimate.currency === "INR" ? "₹" : "$"}
                            {report.scopeApproval.estimate.amount}
                            {report.scopeApproval.estimate.hoursEstimate
                              ? ` (${report.scopeApproval.estimate.hoursEstimate} hrs)`
                              : ""}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Status: {isApproved ? "Approved by Client" : "Awaiting Signature"}
                          </span>
                        </div>
                        {report.scopeApproval.estimate.developerNotes && (
                          <p className="text-[11px] text-slate-600 italic">
                            &quot;{report.scopeApproval.estimate.developerNotes}&quot;
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-100 gap-2">
                      <div className="flex items-center gap-3">
                        {report.clientMeta && (
                          <span className="flex items-center gap-1">
                            <Smartphone className="w-3.5 h-3.5" />
                            Screen: {report.clientMeta.screenResolution} ({report.clientMeta.viewport})
                          </span>
                        )}
                      </div>
                      {report.attachmentUrl && (
                        <a
                          href={report.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-600 font-medium hover:underline inline-flex items-center gap-1"
                        >
                          View Attached Screenshot
                        </a>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {reports.length === 0 && (
              <div className="text-center py-16 bg-white border border-slate-200 rounded-xl text-slate-400 text-sm">
                <Layers className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-700 font-medium">No reports logged for this project yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  Share the client link and access code above to begin receiving items.
                </p>
              </div>
            )}
          </div>
        </main>

        <AnimatePresence>
          {showChat && activeProject && (
            <motion.aside
              initial={{ x: 380, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 380, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="w-84 sm:w-96 bg-white border-l border-slate-200 shadow-xl flex flex-col z-20 h-[calc(100vh-105px)] sticky top-[105px]"
            >
              <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span>{activeProject.name} Chat</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                  </h3>
                  <p className="text-[11px] text-slate-500">Live communication for assigned devs</p>
                </div>
                <button
                  onClick={() => setShowChat(false)}
                  className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/30">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 text-xs">
                    <MessageSquare className="w-8 h-8 text-slate-300 mb-2" />
                    <p>No messages yet.</p>
                    <p className="text-[11px]">Start the conversation with your team!</p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = m.senderEmail.toLowerCase() === user.email?.toLowerCase();
                    return (
                      <div key={m.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                        <div className="flex items-center gap-1.5 mb-1">
                          <span
                            className="w-4 h-4 rounded-full text-[9px] text-white flex items-center justify-center font-bold"
                            style={{ backgroundColor: m.senderColor || "#4f46e5" }}
                          >
                            {(m.senderName || "U")[0].toUpperCase()}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-700">
                            {isMe ? "You" : m.senderName}
                          </span>
                          <span className="text-[9px] text-slate-400">
                            {new Date(m.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <div
                          className={`text-xs px-3.5 py-2 rounded-2xl max-w-[85%] break-words leading-relaxed shadow-2xs ${
                            isMe
                              ? "bg-indigo-600 text-white rounded-tr-none"
                              : "bg-white text-slate-800 border border-slate-200 rounded-tl-none"
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={chatScrollRef} />
              </div>

              <form
                onSubmit={handleSendMessage}
                className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder="Type a team update..."
                  className="flex-1 text-xs border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-600 bg-slate-50 focus:bg-white transition"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isSendingMsg}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white p-2 rounded-lg transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Export Report Format Modal */}
      {showExportModal && activeProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200"
          >
            <div className="flex items-start justify-between mb-1">
              <div>
                <h3 className="text-base font-bold text-slate-900">Export Report</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose a format for <strong className="text-slate-800">{activeProject.name}</strong> ({reports.length} items)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 my-5">
              <button
                type="button"
                onClick={exportAsPdf}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-rose-300 hover:bg-rose-50/50 transition text-left cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 group-hover:bg-rose-100 transition">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">PDF Document (.pdf)</p>
                  <p className="text-[11px] text-slate-500">Clean client-ready report layout to save or print</p>
                </div>
              </button>

              <button
                type="button"
                onClick={exportAsExcel}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition text-left cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:bg-emerald-100 transition">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Excel Spreadsheet (.xlsx)</p>
                  <p className="text-[11px] text-slate-500">Structured table with status, scope, and sign-off columns</p>
                </div>
              </button>

              <button
                type="button"
                onClick={exportAsMarkdown}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition text-left cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 group-hover:bg-indigo-100 transition">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Markdown (.md)</p>
                  <p className="text-[11px] text-slate-500">Lightweight text summary for GitHub, Notion, or docs</p>
                </div>
              </button>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="text-xs font-semibold text-slate-600 hover:bg-slate-100 px-4 py-2 rounded-lg transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Developer Profile & EULA 10-Second Account Deletion Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 my-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between mb-1">
              <h3 className="text-base font-bold text-slate-900">Developer Profile & Account</h3>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Update your display information shown in project chats, or manage your account data.
            </p>

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Display Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Morgan"
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title</label>
                <input
                  type="text"
                  placeholder="e.g. Lead Frontend Engineer"
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Avatar Color</label>
                <div className="flex items-center gap-2 mt-1">
                  {["#4f46e5", "#0284c7", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setAvatarColor(color)}
                      className={`w-6 h-6 rounded-full transition-transform ${
                        avatarColor === color
                          ? "scale-125 ring-2 ring-indigo-500 ring-offset-2"
                          : "hover:scale-110"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="text-xs text-slate-600 px-3 py-2 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50 cursor-pointer"
                >
                  {isSavingProfile ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>

            {user.email && (
              <div className="mt-6 pt-5 border-t border-slate-200">
                <HoldToDeleteAccount
                  userEmail={user.email}
                  userId={user.uid}
                  onDeleted={async () => {
                    try {
                      const auth = getAuth();
                      if (auth.currentUser) {
                        await deleteUser(auth.currentUser);
                      }
                    } catch {
                      // Fallback to context logout if Firebase requires recent re-auth
                    }
                    await logout();
                    router.push("/?account_deleted=true");
                  }}
                />
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* White-Label Agency Branding Modal */}
      {showBrandingModal && activeProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200"
          >
            <div className="flex items-start justify-between mb-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Agency Branding</h3>
                  <p className="text-[11px] text-slate-500">
                    White-label client portals for {activeProject.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBrandingModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-4 p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="inline-flex items-center gap-2">
                {brandLogoUrl ? (
                  <img
                    src={brandLogoUrl}
                    alt="Logo preview"
                    className="h-6 max-w-[120px] object-contain rounded"
                  />
                ) : null}
                <span className="font-black text-base tracking-tight text-slate-900">
                  {brandAgencyName || (!brandLogoUrl ? "TrussQA" : "")}
                  {!brandAgencyName && !brandLogoUrl && (
                    <span style={{ color: brandAccentColor }}>.</span>
                  )}
                </span>
              </div>
              <span
                className="text-[10px] font-bold text-white px-2.5 py-1 rounded-lg"
                style={{ backgroundColor: brandAccentColor }}
              >
                Submit Report
              </span>
            </div>

            <form onSubmit={handleSaveBranding} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Agency Name</label>
                <input
                  type="text"
                  placeholder="e.g. Pixelcraft Studio"
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                  value={brandAgencyName}
                  onChange={(e) => setBrandAgencyName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Logo Image URL</label>
                <input
                  type="url"
                  placeholder="https://yourdomain.com/logo.png"
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                  value={brandLogoUrl}
                  onChange={(e) => setBrandLogoUrl(e.target.value)}
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Use a direct PNG, SVG, or WebP link. Leave blank to keep the default TrussQA wordmark.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Accent Color</label>
                <div className="flex items-center gap-2 mt-1">
                  {["#4f46e5", "#0f172a", "#0284c7", "#059669", "#e11d48", "#d97706"].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setBrandAccentColor(hex)}
                      className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                        brandAccentColor === hex
                          ? "scale-125 ring-2 ring-slate-400 ring-offset-2"
                          : "hover:scale-110"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={brandAccentColor}
                    onChange={(e) => setBrandAccentColor(e.target.value)}
                    className="w-7 h-7 rounded cursor-pointer border border-slate-200 ml-1"
                    title="Pick custom hex color"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBrandingModal(false)}
                  className="text-xs text-slate-600 px-3 py-2 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingBranding}
                  className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50 cursor-pointer"
                >
                  {isSavingBranding ? "Saving..." : "Save Branding"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {showTeamModal && activeProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200"
          >
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Project Team Members</h3>
                <p className="text-xs text-slate-500">
                  Manage developers assigned to {activeProject.name}
                </p>
              </div>
              <button
                onClick={() => setShowTeamModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto mb-4">
              {activeProject.assignedDevelopers && activeProject.assignedDevelopers.length > 0 ? (
                activeProject.assignedDevelopers.map((dev) => (
                  <div key={dev.email} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-slate-800">{dev.email}</p>
                      <span className="text-[10px] uppercase font-bold text-slate-500">{dev.role}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isProjectManager && (
                        <button
                          onClick={() => {
                            setTargetMemberEmail(dev.email);
                            setShowTeamModal(false);
                            setShowPasswordResetModal(true);
                          }}
                          className="text-xs text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2.5 py-1 rounded flex items-center gap-1 transition cursor-pointer"
                          title="Reset password for this teammate"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Reset Password</span>
                        </button>
                      )}

                      {dev.role !== "owner" && dev.email.toLowerCase() !== user.email?.toLowerCase() && (
                        <button
                          onClick={() => {
                            setMemberToRemove(dev.email);
                            setShowTeamModal(false);
                            setShowRemoveModal(true);
                          }}
                          className="text-xs text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2.5 py-1 rounded flex items-center gap-1 transition cursor-pointer"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 py-4 text-center">No other developers assigned.</p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowTeamModal(false)}
                className="text-xs text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-100 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {showRemoveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900 mb-1">Remove Developer</h3>
            <p className="text-xs text-slate-500 mb-4">
              Specify the reason for removing <strong className="text-slate-800">{memberToRemove}</strong>.
              They will receive this message via email and their credentials will be wiped if no other
              projects exist.
            </p>

            <form onSubmit={handleRemoveDeveloper} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason for Removal
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Milestone 1 scope concluded, developer reallocated to another account."
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-rose-500"
                  value={removalReason}
                  onChange={(e) => setRemovalReason(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRemoveModal(false)}
                  className="text-xs text-slate-600 px-3 py-2 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isRemoving}
                  className="text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50 cursor-pointer"
                >
                  {isRemoving ? "Removing & Notifying..." : "Confirm Removal & Send Email"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {showInviteModal && activeProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900 mb-1">Add Developer to Project</h3>
            <form onSubmit={handleInviteDeveloper} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Developer Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="developer@agency.com"
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                  value={inviteDevEmail}
                  onChange={(e) => setInviteDevEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assign Role</label>
                <select
                  value={inviteDevRole}
                  onChange={(e) => setInviteDevRole(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none bg-white cursor-pointer"
                >
                  <option value="developer">Developer</option>
                  <option value="agency_admin">Agency Admin</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="text-xs text-slate-600 px-3 py-2 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isInviting}
                  className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50 cursor-pointer"
                >
                  {isInviting ? "Inviting..." : "Add Developer"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200"
          >
            <h3 className="text-lg font-bold text-slate-900 mb-1">Create New Client Project</h3>
            <p className="text-xs text-slate-500 mb-4">
              Each project gets a globally unique URL slug and an auto-generated client access code.
            </p>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Studio"
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                  value={newProjectName}
                  onChange={(e) => {
                    setNewProjectName(e.target.value);
                    const generated = e.target.value
                      .toLowerCase()
                      .trim()
                      .replace(/[^a-z0-9-_]/g, "-")
                      .replace(/-+/g, "-")
                      .replace(/^-|-$/g, "");
                    setNewProjectSlug(generated);
                  }}
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                    URL Slug
                  </label>
                  {checkingSlug && (
                    <span className="text-[10px] text-slate-400">Checking availability...</span>
                  )}
                  {!checkingSlug && slugAvailable === true && (
                    <span className="text-[10px] text-emerald-600 font-semibold">✓ Available</span>
                  )}
                  {!checkingSlug && slugAvailable === false && (
                    <span className="text-[10px] text-amber-600 font-semibold">
                      ⚠ Taken (Auto-suffix will be applied)
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  placeholder="acme-studio"
                  className="w-full text-sm font-mono border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                  value={newProjectSlug}
                  onChange={(e) =>
                    setNewProjectSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, "-"))
                  }
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Client URL: <code className="text-indigo-600 font-mono">/report/{newProjectSlug || "slug"}</code>
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewProjectName("");
                    setNewProjectSlug("");
                    setSlugAvailable(null);
                  }}
                  className="text-xs font-medium text-slate-600 hover:bg-slate-100 px-3 py-2 rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50 cursor-pointer"
                >
                  {isCreating ? "Creating..." : "Create Project"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {showPasswordResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200"
          >
            <h3 className="text-base font-bold text-slate-900 mb-1">Reset Teammate Password</h3>
            <p className="text-xs text-slate-500 mb-4">
              Reset login credentials for{" "}
              <strong className="text-slate-800">{targetMemberEmail}</strong>. A notification with the
              updated password will be emailed to them immediately.
            </p>

            <form onSubmit={handleManagerPasswordReset} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Password{" "}
                  <span className="text-slate-400 font-normal">(Leave empty to auto-generate)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. SecurePass2026!"
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600 font-mono"
                  value={customNewPassword}
                  onChange={(e) => setCustomNewPassword(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordResetModal(false);
                    setCustomNewPassword("");
                  }}
                  className="text-xs text-slate-600 px-3 py-2 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isResettingPassword}
                  className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50 cursor-pointer"
                >
                  {isResettingPassword ? "Updating & Emailing..." : "Confirm & Send Password"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {showScopeModal && selectedReportForScope && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <FileCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Authorize Scope Expansion</h3>
                <p className="text-[11px] text-slate-500">
                  Provide price estimate and trigger client digital signature
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3 my-3">
              Item: <strong className="text-slate-900">&quot;{selectedReportForScope.summary}&quot;</strong>
            </p>

            <form onSubmit={handleSendScopeQuote} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Client Decision-Maker Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="client@clientcompany.com"
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                  value={scopeClientEmail}
                  onChange={(e) => setScopeClientEmail(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Quote Amount
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="e.g. 15000 or 250"
                    className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                    value={scopeAmount}
                    onChange={(e) => setScopeAmount(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Currency</label>
                  <select
                    value={scopeCurrency}
                    onChange={(e) => setScopeCurrency(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none bg-white cursor-pointer"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Estimated Hours <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="e.g. 4.5"
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                  value={scopeHours}
                  onChange={(e) => setScopeHours(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Scope Explanation & Deliverables
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Custom multi-currency checkout integration requested outside baseline warranty scope."
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-600"
                  value={scopeNotes}
                  onChange={(e) => setScopeNotes(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowScopeModal(false)}
                  className="text-xs text-slate-600 px-3 py-2 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isDispatchingScope}
                  className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50 cursor-pointer"
                >
                  {isDispatchingScope ? "Dispatching..." : "Send Authorization Request"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {showAuditModal && activeAuditRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Digital Sign-Off Audit Record
                </h3>
                <p className="text-[11px] text-slate-500">
                  Technical audit log of scope and fee acceptance
                </p>
              </div>
            </div>

            {(() => {
              const signerName =
                activeAuditRecord.clientName ||
                activeAuditRecord.signerName ||
                activeAuditRecord.name ||
                activeAuditRecord.signedBy ||
                activeAuditRecord.authorizedBy ||
                activeAuditRecord.client?.name ||
                "Not recorded";

              const signerEmail =
                activeAuditRecord.clientEmail ||
                activeAuditRecord.signerEmail ||
                activeAuditRecord.email ||
                activeAuditRecord.client?.email ||
                "";

              const signerPhone =
                activeAuditRecord.clientPhone ||
                activeAuditRecord.signerPhone ||
                activeAuditRecord.phone ||
                activeAuditRecord.client?.phone ||
                "";

              const contactDisplay = [signerEmail, signerPhone].filter(Boolean).join(" • ") || "Not recorded";

              const declarationText =
                activeAuditRecord.declaration ||
                activeAuditRecord.declarationText ||
                activeAuditRecord.acceptedDeclaration ||
                activeAuditRecord.statement ||
                "Scope and fee accepted digitally";

              return (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5 text-xs text-slate-700">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      Authorized Signer
                    </span>
                    <span className="font-semibold text-slate-900">{signerName}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      Signer Contact
                    </span>
                    <span className="font-mono text-slate-800">{contactDisplay}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      Execution Timestamp
                    </span>
                    <span className="font-mono text-slate-800">
                      {activeAuditRecord.signedAt
                        ? new Date(activeAuditRecord.signedAt).toLocaleString()
                        : "Not recorded"}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      IP Address & Network Signature
                    </span>
                    <span className="font-mono text-slate-800">
                      {activeAuditRecord.ipAddress || "Not recorded"}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      Declaration Accepted
                    </span>
                    <span className="italic text-slate-600">&quot;{declarationText}&quot;</span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      SHA-256 Audit Validation Hash
                    </span>
                    <span className="font-mono text-[9px] break-all bg-white border border-slate-200 p-1.5 rounded block text-indigo-700">
                      {activeAuditRecord.auditToken || activeAuditRecord.hash || "Not recorded"}
                    </span>
                  </div>
                </div>
              );
            })()}

            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={() => setShowAuditModal(false)}
                className="text-xs font-semibold bg-slate-900 hover:bg-black text-white px-4 py-2 rounded-lg transition cursor-pointer"
              >
                Close Audit Proof
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Global In-App Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4"
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  confirmModal.tone === "danger"
                    ? "bg-rose-50 text-rose-600"
                    : confirmModal.tone === "warning"
                    ? "bg-amber-50 text-amber-600"
                    : "bg-indigo-50 text-indigo-600"
                }`}
              >
                {confirmModal.tone === "danger" ? (
                  <Trash2 className="w-5 h-5" />
                ) : (
                  <AlertTriangle className="w-5 h-5" />
                )}
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{confirmModal.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {confirmModal.description}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmModal(null)}
                className="text-xs font-semibold text-slate-600 hover:bg-slate-100 px-4 py-2 rounded-lg transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={async () => {
                  setConfirmBusy(true);
                  try {
                    await confirmModal.onConfirm();
                    setConfirmModal(null);
                  } finally {
                    setConfirmBusy(false);
                  }
                }}
                className={`text-xs font-bold text-white px-4 py-2 rounded-lg transition cursor-pointer disabled:opacity-60 ${
                  confirmModal.tone === "danger"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : confirmModal.tone === "warning"
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >
                {confirmBusy ? "Working..." : confirmModal.confirmLabel || "Confirm"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}