"use client";

import React, { useState } from "react";
import {
  BarChart3,
  TrendingUp,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";

const THROUGHPUT_DATA = [
  { date: "Aug 01", completed: 120, rejected: 12 },
  { date: "Aug 02", completed: 180, rejected: 14 },
  { date: "Aug 03", completed: 240, rejected: 18 },
  { date: "Aug 04", completed: 310, rejected: 10 },
  { date: "Aug 05", completed: 420, rejected: 15 },
  { date: "Aug 06", completed: 490, rejected: 22 },
  { date: "Aug 07", completed: 580, rejected: 19 },
];

const REJECTION_REASON_DATA = [
  { reason: "Loose Box", count: 184 },
  { reason: "Wrong Class", count: 92 },
  { reason: "Missed Object", count: 68 },
  { reason: "Attributes Error", count: 42 },
  { reason: "Noise/Artifact", count: 34 },
];

const TOOLTIP_STYLE = {
  backgroundColor: "#12111d",
  borderColor: "rgba(167,139,250,0.22)",
  borderRadius: "10px",
  fontSize: "12px",
  color: "#f4f4f8",
};

const KPI_CARDS = [
  {
    title: "Total Completed Annotations",
    icon: CheckCircle2,
    accent: "text-violet-300 border-violet-500/25 bg-violet-500/12",
  },
  {
    title: "Quality Index (Score)",
    icon: ShieldCheck,
    accent: "text-emerald-300 border-emerald-500/25 bg-emerald-500/12",
  },
  {
    title: "Rejection Defect Rate",
    icon: AlertTriangle,
    accent: "text-rose-300 border-rose-500/25 bg-rose-500/12",
  },
  {
    title: "Mean Annotation Time",
    icon: Clock,
    accent: "text-fuchsia-300 border-fuchsia-500/25 bg-fuchsia-500/12",
  },
];

export function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState("30d");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/25 bg-violet-500/12 text-violet-300">
              <BarChart3 className="h-4 w-4" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Analytics &amp; Quality Diagnostics
            </h1>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Operational throughput trends, reviewer agreement diagnostics, and
            defect taxonomy breakdowns.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0b0b13] p-1">
          <Calendar className="ml-2 mr-1 h-3.5 w-3.5 text-zinc-500" />
          {["today", "7d", "30d", "90d"].map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setTimeRange(range)}
              className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold uppercase transition-all ${
                timeRange === range
                  ? "bg-violet-500/20 text-violet-200 border border-violet-500/35"
                  : "text-zinc-400 hover:text-zinc-200 border border-transparent"
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {KPI_CARDS.map(({ title, icon: Icon, accent }) => (
          <div
            key={title}
            className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 space-y-3 transition-colors hover:border-violet-500/25"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-400">{title}</span>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${accent}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Real-time analytics telemetry for{" "}
              <span className="font-mono text-zinc-300 uppercase">
                {timeRange}
              </span>{" "}
              is awaiting backend aggregation.
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <TrendingUp className="h-4 w-4 text-violet-400" />
                Annotation Throughput Volume
              </h3>
              <p className="mt-0.5 text-xs text-zinc-400">
                Completed tasks over selected window
              </p>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={THROUGHPUT_DATA}>
                <defs>
                  <linearGradient id="auroraAreaViolet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.05)"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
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
                <RechartsTooltip contentStyle={TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="completed"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  fill="url(#auroraAreaViolet)"
                  name="Completed"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <AlertTriangle className="h-4 w-4 text-fuchsia-400" />
              Rejection Defect Taxonomy Breakdown
            </h3>
            <p className="mt-0.5 text-xs text-zinc-400">
              Primary defect categories flagged during QA inspection
            </p>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REJECTION_REASON_DATA} layout="vertical">
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.05)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  dataKey="reason"
                  type="category"
                  stroke="#a1a1aa"
                  fontSize={11}
                  width={108}
                  tickLine={false}
                  axisLine={false}
                />
                <RechartsTooltip
                  contentStyle={TOOLTIP_STYLE}
                  cursor={{ fill: "rgba(167,139,250,0.06)" }}
                />
                <Bar
                  dataKey="count"
                  fill="#e879f9"
                  radius={[0, 6, 6, 0]}
                  name="Defects Count"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
