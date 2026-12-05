"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { tasksApi } from "@/lib/api/tasks";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { WorkflowTimeline } from "@/components/shared/WorkflowTimeline";
import {
  Activity,
  ArrowLeft,
  Calendar,
  PenTool,
  Tag,
  User,
} from "lucide-react";

export function TaskDetailsInspector({ id }) {
  const { data: task, isLoading } = useQuery({
    queryKey: ["task", id],
    queryFn: () => tasksApi.getTaskById(id),
  });

  if (isLoading || !task) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-16 rounded-2xl border border-white/[0.06] bg-[#0b0b13]" />
        <div className="h-24 rounded-2xl border border-white/[0.06] bg-[#0b0b13]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-44 rounded-2xl border border-white/[0.06] bg-[#0b0b13]"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Link
            href="/tasks"
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#0b0b13] text-zinc-400 transition-colors hover:border-violet-500/35 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-md border border-violet-500/25 bg-violet-500/12 px-2 py-0.5 font-mono text-xs font-semibold text-violet-300">
                {task.id}
              </span>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                {task.title}
              </h1>
              <StatusBadge status={task.status} size="sm" />
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Dataset:{" "}
              <span className="text-zinc-200 font-medium">
                {task.datasetName || "Default Dataset"}
              </span>
            </p>
          </div>
        </div>

        <Link
          href={`/annotation?taskId=${task.id}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500"
        >
          <PenTool className="h-3.5 w-3.5" />
          <span>Open in Annotation Studio</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 space-y-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
          Workflow Lifecycle Progress
        </h2>
        <WorkflowTimeline currentStatus={task.status} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 space-y-4">
          <h3 className="flex items-center gap-2 border-b border-white/[0.06] pb-3 text-xs font-semibold uppercase tracking-wider text-zinc-300">
            <Tag className="h-3.5 w-3.5 text-violet-400" />
            Task Parameters
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Task Type</span>
              <span className="font-medium text-zinc-200">{task.type}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Priority Level</span>
              <span className="rounded-full border border-rose-500/25 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-rose-300">
                {task.priority}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Current Revision</span>
              <span className="font-mono font-semibold text-violet-300">
                v{task.revisionVersion}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Active Annotations</span>
              <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                {task.annotations?.length ?? task.annotationCount ?? 0} objects
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 space-y-4">
          <h3 className="flex items-center gap-2 border-b border-white/[0.06] pb-3 text-xs font-semibold uppercase tracking-wider text-zinc-300">
            <User className="h-3.5 w-3.5 text-emerald-400" />
            Assigned Personnel
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Annotator</span>
              <span className="font-medium text-zinc-200">
                {task.assigneeName || (
                  <span className="text-zinc-500">Unassigned</span>
                )}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Reviewer</span>
              <span className="font-medium text-fuchsia-300">
                {task.reviewerName || (
                  <span className="text-zinc-500">Unassigned</span>
                )}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">SLA Deadline</span>
              <span className="font-mono text-zinc-300 tabular-nums">
                {task.slaDeadline
                  ? new Date(task.slaDeadline).toLocaleDateString()
                  : "—"}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 space-y-4">
          <h3 className="flex items-center gap-2 border-b border-white/[0.06] pb-3 text-xs font-semibold uppercase tracking-wider text-zinc-300">
            <Calendar className="h-3.5 w-3.5 text-fuchsia-400" />
            Timestamp Audit
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-500">Created</span>
              <span className="font-mono text-[11px] text-zinc-300 tabular-nums">
                {new Date(task.createdAt).toLocaleString()}
              </span>
            </div>
            {task.submittedAt && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Submitted</span>
                <span className="font-mono text-[11px] text-sky-300 tabular-nums">
                  {new Date(task.submittedAt).toLocaleString()}
                </span>
              </div>
            )}
            {task.reviewedAt && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Reviewed</span>
                <span className="font-mono text-[11px] text-fuchsia-300 tabular-nums">
                  {new Date(task.reviewedAt).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Activity className="h-4 w-4 text-violet-400" />
            Activity History Stream
          </h2>
          <span className="rounded-full border border-white/[0.08] bg-[#07070d] px-2.5 py-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
            {task.activityHistory?.length ?? 0} events
          </span>
        </div>

        {(task.activityHistory ?? []).length === 0 ? (
          <p className="py-6 text-center text-xs text-zinc-500">
            No activity events recorded for this task yet.
          </p>
        ) : (
          <div className="relative space-y-3.5 before:absolute before:bottom-2 before:left-3 before:top-2 before:w-px before:bg-white/[0.08]">
            {(task.activityHistory ?? []).map((act) => (
              <div key={act.id} className="relative flex items-start gap-4 pl-8">
                <div className="absolute left-3 top-2.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-violet-400 bg-[#05050a]" />
                <div className="flex-1 rounded-xl border border-white/[0.06] bg-[#07070d] p-3.5 text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-zinc-100">
                        {act.actor?.name || "System"}
                      </span>
                      <span className="rounded border border-violet-500/25 bg-violet-500/12 px-1.5 py-0.2 text-[10px] font-semibold uppercase text-violet-300">
                        {act.actor?.role || "BOT"}
                      </span>
                      <span className="font-mono text-[11px] text-emerald-400">
                        {act.action}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-zinc-500 tabular-nums">
                      {new Date(act.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-zinc-400 leading-relaxed">{act.details}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
