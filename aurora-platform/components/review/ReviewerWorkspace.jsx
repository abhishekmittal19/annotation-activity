"use client";

import React, { useEffect, useState } from "react";
import { tasksApi } from "@/lib/api/tasks";

import { StatusBadge } from "@/components/shared/StatusBadge";
import { WorkflowTimeline } from "@/components/shared/WorkflowTimeline";

import {
  ShieldCheck,
  XCircle,
  CheckCircle2,
  Eye,
  Layers,
  Clock,
  Star,
  Sliders,
  X,
} from "lucide-react";

export function ReviewerWorkspace() {
  const [activeTask, setActiveTask] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [diffMode, setDiffMode] = useState("OVERLAY");

  useEffect(() => {
    let cancelled = false;

    const loadReviewTasks = async () => {
      try {
        setIsLoading(true);
        setLoadError("");

        const response = await tasksApi.getTasks({
          status: "submitted",
          page: 1,
          pageSize: 50,
        });

        const items = (response.items || []).map((task) => ({
          ...task,
          id: task.id,
          assigneeName: task.assignee?.name || "Unassigned",
          imageUrl: task.meta?.imageUrl || "",
          annotations: task.annotations || [],
          revisionVersion: task.revisionVersion || 1,
          slaDeadline: task.slaDeadline || task.updatedAt,
        }));

        if (!cancelled) {
          setTasks(items);
          setActiveTask(items[0] || null);
        }
      } catch (error) {
        console.error("Failed to load review queue:", error);
        if (!cancelled) {
          setLoadError("Unable to load submitted tasks.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadReviewTasks();

    return () => {
      cancelled = true;
    };
  }, []);

  const [checklist, setChecklist] = useState({
    correctLabels: true,
    correctBoundaries: true,
    noMissingObjects: true,
    attributesCorrect: true,
    guidelinesFollowed: true,
  });

  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [qualityRating, setQualityRating] = useState(5);

  const [rejectionReason, setRejectionReason] = useState(
    "Loose Bounding Box / Boundary Padding",
  );
  const [severity, setSeverity] = useState("MAJOR");
  const [detailedFeedback, setDetailedFeedback] = useState(
    "Bounding box #1 has excessive margin padding on the top and right edges. Please snap boundaries tightly to the vehicle contour per Section 3.2.",
  );
  const [requiredCorrection, setRequiredCorrection] = useState(
    "1. Tighten top boundary margin by ~12px\n2. Re-evaluate occlusion score",
  );

  const [notification, setNotification] = useState(null);

  const allChecklistPassed = Object.values(checklist).every(Boolean);

  const handleConfirmApproval = async () => {
    try {
      await tasksApi.reviewTask(activeTask.id, "APPROVE", {
        rating: qualityRating,
      });
      setActiveTask({ ...activeTask, status: "APPROVED" });
      setShowApprovalModal(false);
      setNotification(
        "Task approved successfully and queued for dataset export!",
      );
      setTimeout(() => setNotification(null), 4000);
    } catch {
      alert("Error submitting approval");
    }
  };

  const handleConfirmRejection = async () => {
    try {
      await tasksApi.reviewTask(activeTask.id, "REJECT", {
        rejectionReason,
        severity,
        feedback: detailedFeedback,
        requiredCorrections: requiredCorrection.split("\n").filter(Boolean),
      });
      setActiveTask({ ...activeTask, status: "REWORK_REQUIRED" });
      setShowRejectionModal(false);
      setNotification("Task rejected. Rework package sent to Annotator.");
      setTimeout(() => setNotification(null), 4000);
    } catch {
      alert("Error submitting rejection");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-20 rounded-2xl border border-white/[0.06] bg-[#0b0b13]" />
        <div className="h-[520px] rounded-2xl border border-white/[0.06] bg-[#0b0b13]" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-6 text-xs text-rose-300">
        {loadError}
      </div>
    );
  }

  if (!activeTask) {
    return (
      <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0b0b13] p-12 text-center space-y-2">
        <ShieldCheck className="mx-auto h-6 w-6 text-fuchsia-400" />
        <h2 className="text-sm font-semibold text-white">
          Review queue is clear
        </h2>
        <p className="text-xs text-zinc-400">
          No submitted tasks are waiting for QA review right now.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-6rem)] xl:h-[calc(100vh-6rem)] gap-3">
      <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded-md border border-violet-500/25 bg-violet-500/12 px-2 py-0.5 font-mono text-xs font-semibold text-violet-300">
              {activeTask.id}
            </span>
            <h1 className="text-sm font-semibold text-white truncate">
              {activeTask.title}
            </h1>
            <StatusBadge status={activeTask.status} size="sm" />
            <span className="rounded-full border border-fuchsia-500/30 bg-fuchsia-500/12 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-300">
              QA Review Mode
            </span>
          </div>
          <p className="mt-1 text-[11px] text-zinc-400">
            Annotator:{" "}
            <span className="font-medium text-zinc-200">
              {activeTask.assigneeName}
            </span>{" "}
            (96.4% QA Pass Rate)
            <span className="mx-2 text-zinc-700">·</span>
            SLA:{" "}
            <span className="font-mono text-zinc-300 tabular-nums">
              {new Date(activeTask.slaDeadline).toLocaleDateString()}
            </span>
          </p>
        </div>

        <div className="w-full lg:w-auto overflow-x-auto min-w-0">
          <WorkflowTimeline currentStatus={activeTask.status} />
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-3 min-h-0">
        <div className="col-span-1 md:col-span-4 xl:col-span-2 rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-3 flex flex-col justify-between overflow-y-auto max-h-60 md:max-h-none space-y-3">
          <div>
            <h2 className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <Layers className="h-3.5 w-3.5 text-fuchsia-400" />
              Review Queue ({tasks.length})
            </h2>

            <div className="space-y-1.5">
              {tasks.map((task) => {
                const isActive = activeTask.id === task.id;
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => setActiveTask(task)}
                    className={`w-full rounded-xl border p-2.5 text-left text-xs transition-all ${
                      isActive
                        ? "border-fuchsia-500/45 bg-fuchsia-500/[0.1] shadow-sm shadow-fuchsia-500/10"
                        : "border-white/[0.06] bg-[#07070d] hover:border-white/[0.12] hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-1">
                      <span className="font-mono text-[11px] font-semibold text-violet-300 truncate">
                        {task.id}
                      </span>
                      <StatusBadge
                        status={task.status}
                        size="sm"
                        showIcon={false}
                      />
                    </div>
                    <p className="line-clamp-1 font-medium text-zinc-200">
                      {task.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#07070d] p-3 space-y-2 text-xs">
            <h3 className="flex items-center gap-1.5 font-semibold text-fuchsia-300">
              <Sliders className="h-3.5 w-3.5" />
              Revision Diff Engine
            </h3>
            <div className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-[#0b0b13] p-1">
              <button
                type="button"
                onClick={() => setDiffMode("OVERLAY")}
                className={`flex-1 rounded-md py-1 text-[10px] font-semibold transition-colors ${
                  diffMode === "OVERLAY"
                    ? "bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-500/30"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Ghost Overlay
              </button>
              <button
                type="button"
                onClick={() => setDiffMode("SPLIT")}
                className={`flex-1 rounded-md py-1 text-[10px] font-semibold transition-colors ${
                  diffMode === "SPLIT"
                    ? "bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-500/30"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Side-by-Side
              </button>
            </div>
          </div>
        </div>

        <div className="col-span-1 md:col-span-8 xl:col-span-7 rounded-2xl border border-white/[0.07] bg-[#07070d] flex flex-col overflow-hidden min-h-[380px] sm:min-h-[460px]">
          <div className="h-10 border-b border-white/[0.06] bg-[#0b0b13] px-4 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-fuchsia-400" />
              <span className="font-medium text-zinc-200">
                Quality Inspection Canvas
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-zinc-500">Diff Mode:</span>
              <span className="rounded-md border border-violet-500/25 bg-violet-500/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-violet-300">
                {diffMode}
              </span>
            </div>
          </div>

          <div className="flex-1 relative overflow-auto flex items-center justify-center p-5 bg-aurora-dots">
            <div className="relative rounded-lg border border-white/[0.1] shadow-2xl overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  activeTask.imageUrl ||
                  "https://images.unsplash.com/photo-1508974239320-0a029497e820?w=1200&q=80"
                }
                alt="Review Target Viewport"
                className="max-w-none w-[800px] h-[450px] object-cover pointer-events-none"
              />

              {activeTask.annotations.map((obj) => (
                <div
                  key={obj.id}
                  style={{
                    left: `${obj.geometry.x}px`,
                    top: `${obj.geometry.y}px`,
                    width: `${obj.geometry.width}px`,
                    height: `${obj.geometry.height}px`,
                  }}
                  className="absolute border-2 border-emerald-400 bg-emerald-500/10"
                >
                  <span className="absolute -top-5 left-0 rounded-t bg-emerald-400 px-1.5 py-0.5 text-[10px] font-bold text-zinc-950">
                    v{activeTask.revisionVersion}: {obj.label}
                  </span>
                </div>
              ))}

              {diffMode === "OVERLAY" && (
                <div
                  style={{
                    left: "190px",
                    top: "290px",
                    width: "360px",
                    height: "195px",
                  }}
                  className="pointer-events-none absolute border-2 border-dashed border-rose-500/70 bg-rose-500/10"
                >
                  <span className="absolute -bottom-5 left-0 rounded-b border border-rose-500/40 bg-rose-950/90 px-1.5 py-0.5 text-[9px] font-semibold text-rose-300">
                    v1 Ghost (Rejected)
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-span-1 md:col-span-12 xl:col-span-3 rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-3.5 flex flex-col justify-between overflow-y-auto max-h-80 xl:max-h-none space-y-4">
          <div className="space-y-3.5">
            <div className="rounded-xl border border-white/[0.07] bg-[#07070d] p-3 flex items-center gap-3 text-xs">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 text-[11px] font-bold text-white">
                AR
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-zinc-100">
                  {activeTask.assigneeName || "Alex Rivera"}
                </p>
                <p className="text-[11px] text-zinc-400">
                  Accuracy: 96.4% · 342 tasks
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#07070d] p-3.5 space-y-2.5 text-xs">
              <h4 className="font-semibold text-zinc-200">Confidence Score</h4>
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">AI Model Match</span>
                <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                  98.4%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full w-[98.4%] rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-emerald-400" />
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#07070d] p-3.5 space-y-2.5 text-xs">
              <h4 className="flex items-center gap-1.5 font-semibold text-fuchsia-300">
                <ShieldCheck className="h-4 w-4 text-fuchsia-400" />
                QA Rubric Checklist
              </h4>

              <div className="space-y-2 text-[11px]">
                {Object.entries({
                  correctLabels: "All class labels are accurate",
                  correctBoundaries:
                    "Bounding box boundaries snapped (<3px)",
                  noMissingObjects: "No missing objects in viewport",
                  attributesCorrect: "Occlusion & truncation verified",
                  guidelinesFollowed: "Project taxonomy rules followed",
                }).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-start gap-2 text-zinc-300 hover:text-white"
                  >
                    <input
                      type="checkbox"
                      checked={checklist[key]}
                      onChange={(e) =>
                        setChecklist({ ...checklist, [key]: e.target.checked })
                      }
                      className="mt-0.5 rounded border-white/[0.15] bg-[#0b0b13] text-violet-500 focus:ring-violet-500/40"
                    />
                    <span className="leading-snug">{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#07070d] px-3.5 py-2.5 text-xs">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <Clock className="h-3.5 w-3.5 text-fuchsia-400" />
              Active Review Time
            </span>
            <span className="font-mono font-semibold text-fuchsia-300 tabular-nums">
              01:45
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          {notification && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {notification}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowRejectionModal(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/20"
          >
            <XCircle className="h-3.5 w-3.5 text-rose-400" />
            <span>Reject &amp; Request Rework</span>
          </button>

          <button
            type="button"
            onClick={() => setShowApprovalModal(true)}
            disabled={!allChecklistPassed}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              allChecklistPassed
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400"
                : "cursor-not-allowed border border-white/[0.08] bg-white/[0.04] text-zinc-500"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Approve Annotation</span>
          </button>
        </div>
      </div>

      {showApprovalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-violet-500/20 bg-[#12111d] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Confirm Task Approval — {activeTask.id}
              </h3>
              <button
                type="button"
                onClick={() => setShowApprovalModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-zinc-300">
              <p>
                You are about to mark this annotation task as{" "}
                <strong className="text-emerald-300">APPROVED</strong>.
              </p>
              <div>
                <label className="mb-1.5 block font-medium text-zinc-400">
                  Annotator Quality Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setQualityRating(star)}
                      className={`rounded-lg p-1.5 transition-colors ${
                        qualityRating >= star
                          ? "text-amber-400"
                          : "text-zinc-600 hover:text-zinc-400"
                      }`}
                    >
                      <Star className="h-5 w-5 fill-current" />
                    </button>
                  ))}
                  <span className="ml-2 font-mono font-semibold text-amber-300">
                    {qualityRating}/5
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-white/[0.06] pt-4">
              <button
                type="button"
                onClick={() => setShowApprovalModal(false)}
                className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmApproval}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Confirm Approval &amp; Archive
              </button>
            </div>
          </div>
        </div>
      )}

      {showRejectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-rose-500/20 bg-[#12111d] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <XCircle className="h-4 w-4 text-rose-400" />
                Reject &amp; Issue Rework — {activeTask.id}
              </h3>
              <button
                type="button"
                onClick={() => setShowRejectionModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="mb-1.5 block font-medium text-zinc-300">
                  Rejection Reason Category
                </label>
                <select
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] p-2.5 text-zinc-200 focus:border-violet-500/60 focus:outline-none"
                >
                  <option value="Loose Bounding Box / Boundary Padding">
                    Loose Bounding Box / Boundary Padding
                  </option>
                  <option value="Wrong Class Classification">
                    Wrong Class Classification
                  </option>
                  <option value="Missed Object in Viewport">
                    Missed Object in Viewport
                  </option>
                  <option value="Incorrect Attributes">
                    Incorrect Attributes (Occlusion/Truncation)
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-zinc-300">
                  Defect Severity
                </label>
                <div className="flex gap-2">
                  {["MINOR", "MAJOR", "CRITICAL"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSeverity(s)}
                      className={`flex-1 rounded-lg border py-2 text-xs font-semibold transition-all ${
                        severity === s
                          ? s === "CRITICAL"
                            ? "border-rose-500/50 bg-rose-500/15 text-rose-300"
                            : "border-amber-500/50 bg-amber-500/15 text-amber-300"
                          : "border-white/[0.07] bg-[#07070d] text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-zinc-300">
                  Detailed QA Feedback
                </label>
                <textarea
                  rows={3}
                  value={detailedFeedback}
                  onChange={(e) => setDetailedFeedback(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] p-2.5 text-zinc-200 focus:border-violet-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-zinc-300">
                  Actionable Required Corrections
                </label>
                <textarea
                  rows={2}
                  value={requiredCorrection}
                  onChange={(e) => setRequiredCorrection(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] p-2.5 font-mono text-xs text-amber-300 focus:border-violet-500/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-white/[0.06] pt-4">
              <button
                type="button"
                onClick={() => setShowRejectionModal(false)}
                className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRejection}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
              >
                Submit Rejection &amp; Notify Annotator
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
