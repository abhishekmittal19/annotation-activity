"use client";

import React, { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { usersApi } from "@/lib/api/users";

const ROLES = [
  { value: "ALL", label: "All Roles" },
  { value: "ADMIN", label: "Admin" },
  { value: "MANAGER", label: "Manager" },
  { value: "ANNOTATOR", label: "Annotator" },
  { value: "REVIEWER", label: "Reviewer" },
];

const ROLE_STYLES = {
  ADMIN: "border-violet-500/30 bg-violet-500/15 text-violet-300",
  MANAGER: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  ANNOTATOR: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  REVIEWER: "border-fuchsia-500/30 bg-fuchsia-500/15 text-fuchsia-300",
};

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function TeamRoster() {
  const [selectedRole, setSelectedRole] = useState("ALL");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await usersApi.getUsers();
        const userList = Array.isArray(response)
          ? response
          : response?.users || response?.data?.users || response?.data || [];

        setUsers(Array.isArray(userList) ? userList : []);
      } catch (err) {
        console.error("Failed to load team members:", err);
        setError("Unable to load team members.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter(
    (user) =>
      selectedRole === "ALL" || user.role?.toUpperCase() === selectedRole,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/25 bg-violet-500/12 text-violet-300">
              <Users className="h-4 w-4" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Personnel &amp; Workload Roster
            </h1>
            <span className="rounded-full border border-white/[0.08] bg-[#0b0b13] px-2.5 py-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
              {filteredUsers.length}
            </span>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Role roster, individual accuracy telemetry, and active task
            capacity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0b0b13] p-1">
          {ROLES.map((role) => (
            <button
              key={role.value}
              type="button"
              onClick={() => setSelectedRole(role.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                selectedRole === role.value
                  ? "bg-violet-500/20 text-violet-200 border border-violet-500/35"
                  : "text-zinc-400 hover:text-zinc-200 border border-transparent"
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 animate-pulse">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-2xl border border-white/[0.06] bg-[#0b0b13]"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-5 text-xs text-rose-300">
          {error}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#0b0b13] p-10 text-center text-xs text-zinc-400">
          No team members found for the selected role.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredUsers.map((user) => {
            const roleKey = user.role?.toUpperCase() || "ANNOTATOR";
            const badgeStyle =
              ROLE_STYLES[roleKey] ||
              "border-white/[0.1] bg-white/[0.05] text-zinc-300";

            return (
              <div
                key={user._id || user.id}
                className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 space-y-4 transition-all hover:border-violet-500/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {user.avatar ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={user.avatar}
                        alt={user.name || "Team member"}
                        className="h-10 w-10 shrink-0 rounded-xl object-cover border border-white/[0.1]"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-emerald-400 text-xs font-bold text-white">
                        {getInitials(user.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-white">
                        {user.name || "Unnamed User"}
                      </h3>
                      <p className="truncate text-xs text-zinc-400">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${badgeStyle}`}
                  >
                    {user.role}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 border-t border-white/[0.06] pt-3.5 text-xs">
                  <div className="rounded-xl border border-white/[0.06] bg-[#07070d] p-3">
                    <span className="block text-[11px] text-zinc-500 mb-1">
                      Accuracy Index
                    </span>
                    <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                      {user.accuracyRate != null
                        ? `${user.accuracyRate}%`
                        : "—"}
                    </span>
                  </div>

                  <div className="rounded-xl border border-white/[0.06] bg-[#07070d] p-3">
                    <span className="block text-[11px] text-zinc-500 mb-1">
                      Active Workload
                    </span>
                    <span className="font-mono font-semibold text-violet-300 tabular-nums">
                      {user.activeWorkload != null
                        ? `${user.activeWorkload} Tasks`
                        : "—"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
