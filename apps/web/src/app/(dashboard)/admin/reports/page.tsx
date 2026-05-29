"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import {
  ArrowLeft,
  Shield,
  Flag,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  Loader2,
  User,
  FileText,
  Star,
  Briefcase,
} from "lucide-react";
import { timeAgo } from "@do-kitu/ui/lib/utils";

const targetTypeLabels: Record<string, string> = {
  user: "User",
  service_listing: "Service Listing",
  review: "Review",
  job_post: "Job Post",
};

const targetTypeIcons: Record<string, React.ElementType> = {
  user: User,
  service_listing: FileText,
  review: Star,
  job_post: Briefcase,
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  reviewed: "bg-blue-100 text-blue-800",
  action_taken: "bg-red-100 text-red-800",
  dismissed: "bg-gray-100 text-gray-600",
};

type ReportStatus = "pending" | "reviewed" | "action_taken" | "dismissed";

export default function AdminReviewQueuePage() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [activeTab, setActiveTab] = useState<ReportStatus>("pending");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState("");

  /* ─── Queries ─── */
  const { data: me, isLoading: meLoading } = trpc.user.me.useQuery(undefined, {
    retry: false,
  });

  const { data: counts } = trpc.report.getCounts.useQuery(undefined, {
    retry: false,
  });

  const { data: reports, isLoading: reportsLoading } =
    trpc.report.listPending.useQuery(
      { status: activeTab },
      { retry: false }
    );

  /* ─── Mutations ─── */
  const updateStatus = trpc.report.updateStatus.useMutation({
    onSuccess: () => {
      setExpandedId(null);
      setAdminNotes("");
      utils.report.listPending.invalidate();
      utils.report.getCounts.invalidate();
    },
  });

  /* ─── Access guard ─── */
  if (meLoading) {
    return (
      <div className="container py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-48 rounded bg-muted" />
          <div className="h-32 rounded-lg bg-muted" />
        </div>
      </div>
    );
  }

  if (!me?.isAdmin) {
    return (
      <div className="container py-12 text-center">
        <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
        <h1 className="mt-4 text-xl font-semibold">Access Denied</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You don&apos;t have permission to view this page.
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  const tabs: { key: ReportStatus; label: string; icon: React.ElementType }[] = [
    { key: "pending", label: "Pending", icon: AlertTriangle },
    { key: "reviewed", label: "Reviewed", icon: Eye },
    { key: "action_taken", label: "Action Taken", icon: CheckCircle2 },
    { key: "dismissed", label: "Dismissed", icon: XCircle },
  ];

  return (
    <div className="container max-w-4xl space-y-6 py-6">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Header */}
      <div className="flex items-center gap-3">
        <Shield className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-xl font-bold">Admin Review Queue</h1>
          <p className="text-sm text-muted-foreground">
            Review flagged content and take action on reports.
          </p>
        </div>
      </div>

      {/* Stat cards */}
      {counts && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            const count = counts[tab.key] ?? 0;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-lg border p-3 text-center transition ${
                  activeTab === tab.key
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "hover:bg-muted"
                }`}
              >
                <TabIcon className="mx-auto h-5 w-5 text-muted-foreground" />
                <p className="mt-1 text-2xl font-bold">{count}</p>
                <p className="text-xs text-muted-foreground">{tab.label}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Tab Pills */}
      <div className="flex gap-1 rounded-lg bg-muted p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${
              activeTab === tab.key
                ? "bg-background shadow text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
            {counts && counts[tab.key] > 0 && (
              <span className="ml-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {counts[tab.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Reports List */}
      {reportsLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse h-20 rounded-lg bg-muted" />
          ))}
        </div>
      ) : !reports?.items.length ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <Flag className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">
            No {activeTab.replace("_", " ")} reports.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.items.map((report) => {
            const TargetIcon =
              targetTypeIcons[report.targetType] || AlertTriangle;
            const isExpanded = expandedId === report.id;

            return (
              <div
                key={report.id}
                className="rounded-lg border bg-card overflow-hidden"
              >
                {/* Report header */}
                <button
                  onClick={() =>
                    setExpandedId(isExpanded ? null : report.id)
                  }
                  className="flex w-full items-center gap-3 p-4 text-left hover:bg-muted/50 transition"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100">
                    <TargetIcon className="h-5 w-5 text-red-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm truncate">
                        {report.reason}
                      </span>
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          statusColors[report.status]
                        }`}
                      >
                        {report.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {targetTypeLabels[report.targetType]} ·{" "}
                      Reported by {report.reporter?.fullName ?? "Unknown"} ·{" "}
                      {timeAgo(report.createdAt)}
                    </p>
                  </div>
                </button>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="border-t p-4 space-y-3">
                    <div className="grid gap-2 text-sm">
                      <div>
                        <span className="font-medium text-muted-foreground">
                          Target ID:{" "}
                        </span>
                        <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                          {report.targetId}
                        </code>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">
                          Target Type:{" "}
                        </span>
                        {targetTypeLabels[report.targetType]}
                      </div>
                      {report.description && (
                        <div>
                          <span className="font-medium text-muted-foreground">
                            Description:{" "}
                          </span>
                          <p className="mt-0.5 whitespace-pre-wrap text-sm">
                            {report.description}
                          </p>
                        </div>
                      )}
                      {report.adminNotes && (
                        <div>
                          <span className="font-medium text-muted-foreground">
                            Admin Notes:{" "}
                          </span>
                          <p className="mt-0.5 whitespace-pre-wrap text-sm">
                            {report.adminNotes}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Admin actions */}
                    {report.status === "pending" && (
                      <div className="space-y-3 border-t pt-3">
                        <textarea
                          value={adminNotes}
                          onChange={(e) => setAdminNotes(e.target.value)}
                          placeholder="Admin notes (optional)…"
                          rows={2}
                          className="w-full rounded-md border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary resize-none"
                        />
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() =>
                              updateStatus.mutate({
                                id: report.id,
                                status: "reviewed",
                                adminNotes: adminNotes || undefined,
                              })
                            }
                            disabled={updateStatus.isPending}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            {updateStatus.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                            Mark Reviewed
                          </button>
                          <button
                            onClick={() =>
                              updateStatus.mutate({
                                id: report.id,
                                status: "action_taken",
                                adminNotes: adminNotes || undefined,
                              })
                            }
                            disabled={updateStatus.isPending}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            {updateStatus.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4" />
                            )}
                            Take Action
                          </button>
                          <button
                            onClick={() =>
                              updateStatus.mutate({
                                id: report.id,
                                status: "dismissed",
                                adminNotes: adminNotes || undefined,
                              })
                            }
                            disabled={updateStatus.isPending}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border px-4 text-sm font-medium text-muted-foreground hover:bg-muted disabled:opacity-50"
                          >
                            {updateStatus.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <XCircle className="h-4 w-4" />
                            )}
                            Dismiss
                          </button>
                        </div>
                        {updateStatus.error && (
                          <p className="text-sm text-destructive">
                            {updateStatus.error.message}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Already resolved actions */}
                    {report.status !== "pending" && (
                      <div className="border-t pt-3">
                        <p className="text-xs text-muted-foreground">
                          Resolved {report.resolvedAt ? timeAgo(report.resolvedAt) : ""}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
