"use client";

import React from "react";
import { Check, AlertTriangle } from "lucide-react";

const STEPS = [
  { key: "PENDING", label: "Created" },
  { key: "ASSIGNED", label: "Assigned" },
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "SUBMITTED", label: "Submitted" },
  { key: "UNDER_REVIEW", label: "Review" },
  { key: "APPROVED_OR_REJECTED", label: "QA Gate" },
  { key: "COMPLETED", label: "Completed" },
];

const ORDER_MAP = {
  PENDING: 1,
  ASSIGNED: 2,
  IN_PROGRESS: 3,
  SUBMITTED: 4,
  UNDER_REVIEW: 5,
  APPROVED_OR_REJECTED: 6,
  APPROVED: 6,
  COMPLETED: 7,
};

export function WorkflowTimeline({ currentStatus, className = "" }) {
  const getStepState = (stepKey) => {
    if (currentStatus === "REJECTED" || currentStatus === "REWORK_REQUIRED") {
      if (stepKey === "APPROVED_OR_REJECTED") return "REJECTED";
    }

    const currentOrder = ORDER_MAP[currentStatus] || 1;
    const stepOrder = ORDER_MAP[stepKey] || 1;

    if (stepOrder < currentOrder) return "COMPLETED";
    if (stepOrder === currentOrder) return "ACTIVE";
    return "UPCOMING";
  };

  return (
    <div
      className={`w-full rounded-xl border border-white/[0.07] bg-[#07070d] px-3.5 py-2.5 ${className}`}
    >
      <div className="flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
        {STEPS.map((step, idx) => {
          const state = getStepState(step.key);
          const isLast = idx === STEPS.length - 1;

          return (
            <React.Fragment key={step.key}>
              <div className="flex items-center gap-2 shrink-0">
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-semibold tabular-nums transition-all ${
                    state === "COMPLETED"
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : state === "ACTIVE"
                        ? "border-violet-400/75 bg-violet-500/20 text-violet-200 ring-2 ring-violet-500/25"
                        : state === "REJECTED"
                          ? "border-rose-500/50 bg-rose-500/15 text-rose-300"
                          : "border-white/[0.08] bg-white/[0.02] text-zinc-500"
                  }`}
                >
                  {state === "COMPLETED" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : state === "REJECTED" ? (
                    <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>
                <div className="flex flex-col leading-tight">
                  <span
                    className={`text-[11px] whitespace-nowrap ${
                      state === "COMPLETED"
                        ? "font-medium text-emerald-300"
                        : state === "ACTIVE"
                          ? "font-semibold text-violet-200"
                          : state === "REJECTED"
                            ? "font-semibold text-rose-300"
                            : "font-medium text-zinc-500"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              </div>

              {!isLast && (
                <div
                  className={`h-px flex-1 min-w-[16px] mx-1.5 rounded-full ${
                    state === "COMPLETED"
                      ? "bg-emerald-500/45"
                      : state === "ACTIVE"
                        ? "bg-violet-500/45"
                        : "bg-white/[0.07]"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
