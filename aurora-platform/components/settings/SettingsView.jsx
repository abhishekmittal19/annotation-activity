"use client";

import React, { useState } from "react";
import { useAppSelector } from "@/store";
import {
  Settings,
  User,
  Bell,
  Sliders,
  CheckCircle2,
} from "lucide-react";

const TABS = [
  { id: "profile", label: "Profile & Account", icon: User },
  { id: "notifications", label: "Notifications & Alerts", icon: Bell },
  { id: "workspace", label: "Workspace Preferences", icon: Sliders },
];

export function SettingsView() {
  const { user } = useAppSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/25 bg-violet-500/12 text-violet-300">
            <Settings className="h-4 w-4" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Workspace &amp; Persona Settings
          </h1>
        </div>
        <p className="mt-1 text-xs text-zinc-400">
          Configure account identity, notification channels, and annotation
          studio defaults.
        </p>
      </div>

      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-[#0b0b13] p-1">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-all ${
                active
                  ? "border border-violet-500/35 bg-violet-500/15 text-white"
                  : "border border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 ${
                  active ? "text-violet-300" : "text-zinc-500"
                }`}
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 sm:p-6 space-y-6"
      >
        {activeTab === "profile" && (
          <div className="space-y-4 text-xs">
            <div>
              <label className="mb-1.5 block font-medium text-zinc-300">
                Full Name
              </label>
              <input
                type="text"
                defaultValue={user?.name || "Sarah Connor"}
                className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3 py-2.5 text-zinc-100 focus:border-violet-500/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-medium text-zinc-300">
                Email Address
              </label>
              <input
                type="email"
                defaultValue={user?.email || "admin@aurora.ai"}
                className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3 py-2.5 text-zinc-100 focus:border-violet-500/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-medium text-zinc-300">
                Active Role
              </label>
              <input
                type="text"
                disabled
                value={user?.role || "ADMIN"}
                className="w-full rounded-lg border border-white/[0.06] bg-[#07070d]/60 px-3 py-2.5 font-mono font-semibold uppercase text-zinc-400"
              />
            </div>
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="space-y-3 text-xs">
            {[
              {
                title: "Task Assignment Alerts",
                desc: "Receive an email notification when assigned to a new task",
              },
              {
                title: "QA Rejection & Rework Toasts",
                desc: "Instant in-app toast notification on QA rejection or rework request",
              },
              {
                title: "SLA Breach Warnings",
                desc: "Automated warning alerts 24 hours prior to task SLA deadline",
              },
            ].map((item) => (
              <label
                key={item.title}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/[0.06] bg-[#07070d] p-3.5 transition-colors hover:border-violet-500/25"
              >
                <input
                  type="checkbox"
                  defaultChecked
                  className="mt-0.5 rounded border-white/[0.15] bg-[#0b0b13] text-violet-500 focus:ring-violet-500/30"
                />
                <div>
                  <p className="font-medium text-zinc-200">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    {item.desc}
                  </p>
                </div>
              </label>
            ))}
          </div>
        )}

        {activeTab === "workspace" && (
          <div className="space-y-4 text-xs">
            <div>
              <label className="mb-1.5 block font-medium text-zinc-300">
                Default Canvas Zoom Level
              </label>
              <select className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3 py-2.5 text-zinc-200 focus:border-violet-500/60 focus:outline-none">
                <option value="100">100% (Original Image)</option>
                <option value="125">125% Zoom</option>
                <option value="150">150% Zoom</option>
              </select>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/[0.06] bg-[#07070d] p-3.5 transition-colors hover:border-violet-500/25">
              <input
                type="checkbox"
                defaultChecked
                className="mt-0.5 rounded border-white/[0.15] bg-[#0b0b13] text-violet-500 focus:ring-violet-500/30"
              />
              <div>
                <p className="font-medium text-zinc-200">
                  Enable Auto-Save Drafts
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  Automatically persist bounding box changes every 30 seconds
                </p>
              </div>
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
          {saved ? (
            <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Settings saved successfully!
            </span>
          ) : (
            <span className="text-[11px] text-zinc-500">
              Changes apply to your current session preferences
            </span>
          )}

          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
}
