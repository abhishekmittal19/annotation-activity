"use client";

import React from "react";
import {
  Hourglass,
  UserCheck,
  Zap,
  Send,
  Search,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    icon: Hourglass,
    pill: "bg-zinc-500/10 text-zinc-300 border-zinc-500/25",
    dot: "bg-zinc-400",
  },
  ASSIGNED: {
    label: "Assigned",
    icon: UserCheck,
    pill: "bg-indigo-500/12 text-indigo-300 border-indigo-500/25",
    dot: "bg-indigo-400",
  },
  IN_PROGRESS: {
    label: "In Progress",
    icon: Zap,
    pill: "bg-violet-500/15 text-violet-200 border-violet-500/35",
    dot: "bg-violet-400 animate-pulse",
  },
  SUBMITTED: {
    label: "Submitted",
    icon: Send,
    pill: "bg-sky-500/12 text-sky-300 border-sky-500/25",
    dot: "bg-sky-400",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    icon: Search,
    pill: "bg-fuchsia-500/12 text-fuchsia-300 border-fuchsia-500/30",
    dot: "bg-fuchsia-400",
  },
  APPROVED: {
    label: "Approved",
    icon: CheckCircle2,
    pill: "bg-emerald-500/12 text-emerald-300 border-emerald-500/30",
    dot: "bg-emerald-400",
  },
  REJECTED: {
    label: "Rejected",
    icon: XCircle,
    pill: "bg-rose-500/12 text-rose-300 border-rose-500/30",
    dot: "bg-rose-400",
  },
  REWORK_REQUIRED: {
    label: "Rework Required",
    icon: RotateCcw,
    pill: "bg-amber-500/12 text-amber-300 border-amber-500/30",
    dot: "bg-amber-400",
  },
  COMPLETED: {
    label: "Completed",
    icon: ShieldCheck,
    pill: "bg-teal-500/12 text-teal-300 border-teal-500/30",
    dot: "bg-teal-400",
  },
};

export function StatusBadge({
  status,
  size = "md",
  showIcon = true,
  className = "",
}) {
  const normalized = typeof status === "string" ? status.toUpperCase() : status;
  const config = STATUS_CONFIG[normalized] || {
    label: status || "Unknown",
    icon: Hourglass,
    pill: "bg-white/[0.05] text-zinc-300 border-white/[0.12]",
    dot: "bg-zinc-400",
  };
  const IconComponent = config.icon;

  const sizeClasses = {
    sm: "text-[11px] px-2 py-0.5 gap-1.5",
    md: "text-xs px-2.5 py-1 gap-1.5 font-medium",
    lg: "text-sm px-3 py-1.5 gap-2 font-semibold",
  };

  const iconSizes = {
    sm: "w-3 h-3",
    md: "w-3.5 h-3.5",
    lg: "w-4 h-4",
  };

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border font-medium tracking-tight transition-colors ${config.pill} ${sizeClasses[size] || sizeClasses.md} ${className}`}
    >
      {showIcon ? (
        <IconComponent className={`${iconSizes[size] || iconSizes.md} shrink-0`} />
      ) : (
        <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${config.dot}`} />
      )}
      <span>{config.label}</span>
    </span>
  );
}
