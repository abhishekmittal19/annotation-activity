"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { connectSocket, disconnectSocket } from "@/lib/socket";
import { tasksApi } from "@/lib/api/tasks";
import { analyticsApi } from "@/lib/api/analytics";

import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart2,
  CheckSquare,
  Clock,
  Plus,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

const PRODUCTIVITY_DATA = [
  { name: "Mon", annotated: 420, reviewed: 390 },
  { name: "Tue", annotated: 580, reviewed: 540 },
  { name: "Wed", annotated: 650, reviewed: 610 },
  { name: "Thu", annotated: 710, reviewed: 680 },
  { name: "Fri", annotated: 840, reviewed: 790 },
  { name: "Sat", annotated: 320, reviewed: 300 },
  { name: "Sun", annotated: 290, reviewed: 280 },
];

const QUALITY_TREND_DATA = [
  { day: "Day 1", passRate: 91.2, rejectionRate: 6.8 },
  { day: "Day 2", passRate: 92.5, rejectionRate: 5.5 },
  { day: "Day 3", passRate: 93.8, rejectionRate: 4.9 },
  { day: "Day 4", passRate: 94.1, rejectionRate: 4.4 },
  { day: "Day 5", passRate: 94.8, rejectionRate: 4.2 },
];

const TOOLTIP_STYLE = {
  backgroundColor: "#12111d",
  borderColor: "rgba(167,139,250,0.22)",
  borderRadius: "10px",
  fontSize: "12px",
  color: "#f4f4f8",
  boxShadow: "0 20px 40px -15px rgba(0,0,0,0.75)",
};

export function DashboardOverview() {
  const queryClient = useQueryClient();

  const {
    data: metrics,
    isLoading: metricsLoading,
    isError: metricsError,
    error: metricsQueryError,
  } = useQuery({
    queryKey: ["dashboard-analytics"],
    queryFn: analyticsApi.getDashboardMetrics,
  });

  useEffect(() => {
    if (metricsError) {
      console.error("Analytics API Error:", metricsQueryError);
    }
  }, [metricsError, metricsQueryError]);

  useEffect(() => {
    let active = true;
    let currentSocket = null;

    const setupSocket = async () => {
      try {
        const socket = await connectSocket();
        if (!active) return;
        currentSocket = socket;

        const handleTaskUpdate = () => {
          queryClient.invalidateQueries({ queryKey: ["tasks"] });
          queryClient.invalidateQueries({ queryKey: ["dashboard-analytics"] });
        };

        const taskEvents = [
          "task:created",
          "task:updated",
          "task:deleted",
          "task:assigned",
          "task:unassigned",
          "task:submitted",
        ];

        taskEvents.forEach((event) => {
          socket.on(event, handleTaskUpdate);
        });
      } catch (error) {
        console.error("Socket Setup Error:", error);
      }
    };

    setupSocket();

    return () => {
      active = false;
      if (currentSocket) {
        currentSocket.off("task:created");
        currentSocket.off("task:updated");
        currentSocket.off("task:deleted");
        currentSocket.off("task:assigned");
        currentSocket.off("task:unassigned");
        currentSocket.off("task:submitted");
      }
      disconnectSocket();
    };
  }, [queryClient]);

  const { data: taskResponse = [] } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => tasksApi.getTasks(),
  });
  const tasks = taskResponse?.items ?? [];

  const pipeline = metrics?.pipeline ?? {};

  const pipelineStates = [
    {
      key: "PENDING",
      label: "Pending",
      count: pipeline.pending ?? 0,
      color: "bg-zinc-400",
    },
    {
      key: "ASSIGNED",
      label: "Assigned",
      count: pipeline.assigned ?? 0,
      color: "bg-indigo-400",
    },
    {
      key: "IN_PROGRESS",
      label: "In Progress",
      count: pipeline.inProgress ?? 0,
      color: "bg-violet-400",
    },
    {
      key: "SUBMITTED",
      label: "Submitted",
      count: pipeline.submitted ?? 0,
      color: "bg-sky-400",
    },
    {
      key: "UNDER_REVIEW",
      label: "Review",
      count: pipeline.underReview ?? 0,
      color: "bg-fuchsia-400",
    },
    {
      key: "APPROVED",
      label: "Approved",
      count: pipeline.approved ?? 0,
      color: "bg-emerald-400",
    },
    {
      key: "REJECTED",
      label: "Rejected",
      count: pipeline.rejected ?? 0,
      color: "bg-rose-400",
    },
    {
      key: "REWORK_REQUIRED",
      label: "Rework",
      count: pipeline.reworkRequired ?? 0,
      color: "bg-amber-400",
    },
    {
      key: "COMPLETED",
      label: "Completed",
      count: pipeline.completed ?? 0,
      color: "bg-teal-400",
    },
  ];

  const totalPipelineTasks = pipelineStates.reduce(
    (sum, item) => sum + (item.count || 0),
    0,
  );

  const urgentAttentionTasks = tasks.filter(
    (t) =>
      t.priority?.toLowerCase() === "high" ||
      t.priority?.toLowerCase() === "urgent" ||
      t.status?.toLowerCase() === "rework_required",
  );

  if (metricsLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 rounded-2xl border border-white/[0.06] bg-[#0b0b13]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-2xl border border-white/[0.06] bg-[#0b0b13]"
            />
          ))}
        </div>
        <div className="h-44 rounded-2xl border border-white/[0.06] bg-[#0b0b13]" />
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-6 text-sm text-rose-300">
        Unable to load dashboard analytics. Please verify the backend service is
        running.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Command Header */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b0b13] p-5 sm:p-6 shadow-[inset_0_1px_0_0_rgba(167,139,250,0.09)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-gradient-to-br from-violet-500/20 via-fuchsia-500/15 to-emerald-400/10 blur-3xl"
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                AnnotOps Control Center
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Operations
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400">
              Real-time task pipeline health, QA pass telemetry, and SLA
              throughput diagnostics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/[0.07] bg-[#07070d] px-3.5 py-2">
              <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                Target SLA
              </p>
              <p className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                98.5% On-Time
              </p>
            </div>

            <Link
              href="/projects/new"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500"
            >
              <Plus className="h-4 w-4" />
              <span>Create Project</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="group rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 transition-all hover:border-violet-500/30 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Total Active Tasks
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/25 bg-violet-500/12 text-violet-300">
              <CheckSquare className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-2">
            <p className="text-3xl font-bold tracking-tight text-white tabular-nums">
              {metrics.activeTasks.toLocaleString()}
            </p>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
              <TrendingUp className="h-3 w-3" />
              +12.4%
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-zinc-500">
            Active across all assigned queues
          </p>
        </div>

        <div className="group rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 transition-all hover:border-emerald-500/30 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Completion Rate
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/12 text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-2">
            <p className="text-3xl font-bold tracking-tight text-emerald-400 tabular-nums">
              {metrics.completionRate}%
            </p>
            <span className="font-mono text-[11px] text-zinc-400">
              Target 95.0%
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-zinc-500">
            First-pass pipeline throughput
          </p>
        </div>

        <div className="group rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 transition-all hover:border-rose-500/30 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Rejection Rate
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/25 bg-rose-500/12 text-rose-300">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-2">
            <p className="text-3xl font-bold tracking-tight text-rose-400 tabular-nums">
              {metrics.rejectionRate}%
            </p>
            <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
              -0.8% MoM
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-zinc-500">
            QA defects flagged for rework
          </p>
        </div>

        <div className="group rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 transition-all hover:border-fuchsia-500/30 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Avg. Review Time (MTTR)
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-fuchsia-500/25 bg-fuchsia-500/12 text-fuchsia-300">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-2">
            <p className="text-3xl font-bold tracking-tight text-fuchsia-300 tabular-nums">
              {metrics.avgReviewTimeMinutes}m
            </p>
            <span className="font-mono text-[11px] text-zinc-400">
              MTTA {metrics.avgAnnotationTimeMinutes}m
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-zinc-500">
            Mean review turnaround latency
          </p>
        </div>
      </div>

      {/* Section 1: Workflow Pipeline */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Task Workflow Pipeline
            </h2>
            <p className="text-xs text-zinc-400">
              Live distribution across all 9 lifecycle stages
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#07070d] px-3 py-1 font-mono text-[11px] text-zinc-300 tabular-nums">
            {totalPipelineTasks.toLocaleString()} total tracked
          </span>
        </div>

        {totalPipelineTasks > 0 && (
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/[0.05]">
            {pipelineStates.map((st) => {
              const pct = (st.count / totalPipelineTasks) * 100;
              if (pct <= 0) return null;
              return (
                <div
                  key={st.key}
                  style={{ width: `${pct}%` }}
                  title={`${st.label}: ${st.count}`}
                  className={`${st.color} transition-all duration-300`}
                />
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-9 gap-2.5">
          {pipelineStates.map((st) => (
            <div
              key={st.key}
              className="rounded-xl border border-white/[0.06] bg-[#07070d] p-3 transition-colors hover:border-violet-500/25 min-w-0"
            >
              <div className="flex items-center gap-1.5 mb-2 min-w-0">
                <span className={`h-2 w-2 rounded-full shrink-0 ${st.color}`} />
                <span className="truncate text-[11px] font-medium text-zinc-400">
                  {st.label}
                </span>
              </div>
              <span className="font-mono text-lg font-bold text-zinc-100 tabular-nums">
                {st.count.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Zap className="h-4 w-4 text-violet-400" />
                Team Productivity Throughput
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Daily annotated vs. reviewed task volumes
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-violet-400" />
                Annotated
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Reviewed
              </span>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PRODUCTIVITY_DATA}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.05)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <RechartsTooltip
                  contentStyle={TOOLTIP_STYLE}
                  cursor={{ fill: "rgba(167,139,250,0.06)" }}
                />
                <Bar
                  dataKey="annotated"
                  fill="#a78bfa"
                  radius={[5, 5, 0, 0]}
                  name="Annotated"
                />
                <Bar
                  dataKey="reviewed"
                  fill="#34d399"
                  radius={[5, 5, 0, 0]}
                  name="Reviewed"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <BarChart2 className="h-4 w-4 text-emerald-400" />
                Quality Pass Rate vs. Rejections
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                First-pass accuracy progression (%)
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Pass %
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-fuchsia-400" />
                Rejection %
              </span>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={QUALITY_TREND_DATA}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.05)"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#71717a"
                  fontSize={11}
                  domain={[0, 100]}
                  tickLine={false}
                  axisLine={false}
                />
                <RechartsTooltip contentStyle={TOOLTIP_STYLE} />
                <Line
                  type="monotone"
                  dataKey="passRate"
                  stroke="#34d399"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#34d399" }}
                  activeDot={{ r: 5 }}
                  name="Pass Rate %"
                />
                <Line
                  type="monotone"
                  dataKey="rejectionRate"
                  stroke="#e879f9"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#e879f9" }}
                  activeDot={{ r: 5 }}
                  name="Rejection %"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Section 4: Urgent Attention Queue */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-5 py-4">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              Tasks Requiring Immediate Attention
              <span className="rounded-full border border-white/[0.08] bg-[#07070d] px-2 py-0.5 font-mono text-[11px] text-zinc-300 tabular-nums">
                {urgentAttentionTasks.length}
              </span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              High-priority items and active rework queues
            </p>
          </div>

          <Link
            href="/tasks"
            className="inline-flex items-center gap-1 text-xs font-medium text-violet-400 transition-colors hover:text-violet-300"
          >
            <span>View all tasks</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/[0.06] bg-[#07070d] text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                <th className="px-5 py-3">Task ID</th>
                <th className="px-5 py-3">Title &amp; Dataset</th>
                <th className="px-5 py-3">Priority</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Assignee</th>
                <th className="px-5 py-3 text-right">SLA Deadline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {urgentAttentionTasks.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-xs text-zinc-500"
                  >
                    No urgent or rework tasks right now. Pipeline SLA is clear.
                  </td>
                </tr>
              ) : (
                urgentAttentionTasks.map((t) => (
                  <tr
                    key={t.id}
                    className="transition-colors hover:bg-violet-500/[0.04]"
                  >
                    <td className="px-5 py-3.5 font-mono font-semibold text-violet-300">
                      <Link href={`/tasks/${t.id}`} className="hover:underline">
                        {t.id}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/tasks/${t.id}`}
                        className="font-medium text-zinc-100 hover:text-violet-300 transition-colors"
                      >
                        {t.title}
                      </Link>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        {t.datasetName}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-full border border-rose-500/25 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-rose-300">
                        {t.priority}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={t.status} size="sm" />
                    </td>
                    <td className="px-5 py-3.5 text-zinc-300">
                      {t.assigneeName || (
                        <span className="text-zinc-500">Unassigned</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-zinc-400 tabular-nums">
                      {t.slaDeadline
                        ? new Date(t.slaDeadline).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
