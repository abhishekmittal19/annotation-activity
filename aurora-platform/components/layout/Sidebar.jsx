"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CheckSquare,
  ClipboardCheck,
  FolderKanban,
  LayoutDashboard,
  Settings,
  Users,
  Workflow,
  X,
} from "lucide-react";

const navSections = [
  {
    label: "Operations",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "Projects", href: "/projects", icon: FolderKanban },
      { name: "Tasks", href: "/tasks", icon: CheckSquare },
    ],
  },
  {
    label: "Workspaces",
    items: [
      { name: "Annotation", href: "/annotation", icon: Workflow },
      { name: "QA Review", href: "/review", icon: ClipboardCheck },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { name: "Analytics", href: "/analytics", icon: BarChart3 },
      { name: "Team", href: "/team", icon: Users },
    ],
  },
  {
    label: "System",
    items: [{ name: "Settings", href: "/settings", icon: Settings }],
  },
];

const allNavItems = navSections.flatMap((section) => section.items);

function AuroraLogoMark() {
  return (
    <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-400 via-fuchsia-500 to-emerald-400 p-[1px] shadow-md shadow-violet-500/25">
      <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#090812]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4 text-violet-300"
          aria-hidden="true"
        >
          <path
            d="M12 3L20 19H16.2L12 10.2L7.8 19H4L12 3Z"
            fill="currentColor"
          />
          <path
            d="M8.5 15.5H15.5"
            stroke="#34d399"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

function SidebarNavContent({ pathname, onNavigate }) {
  return (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {navSections.map((section) => (
        <div key={section.label}>
          <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
            {section.label}
          </p>
          <div className="space-y-0.5">
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`group relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px] transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-violet-500/[0.14] via-fuchsia-500/[0.06] to-transparent text-white font-medium shadow-[inset_0_1px_0_0_rgba(167,139,250,0.12)]"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-violet-400 to-fuchsia-400 shadow-[0_0_10px_rgba(167,139,250,0.85)]" />
                  )}
                  <Icon
                    size={16}
                    className={`shrink-0 transition-colors ${
                      isActive
                        ? "text-violet-300"
                        : "text-zinc-500 group-hover:text-zinc-300"
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function SidebarFooter() {
  return (
    <div className="border-t border-white/[0.06] p-3">
      <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#07070d] px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-zinc-200">
              AnnotOps Cluster
            </p>
            <p className="text-[10px] text-zinc-500">Realtime Sync</p>
          </div>
        </div>
        <span className="rounded border border-violet-500/20 bg-violet-500/10 px-1.5 py-0.5 font-mono text-[10px] text-violet-300">
          v7.2
        </span>
      </div>
    </div>
  );
}

export function Sidebar({ mobileOpen = false, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm xl:hidden"
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-white/[0.07] bg-[#08080f] transition-transform duration-300 ease-in-out xl:hidden ${
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-white/[0.06] px-4">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex items-center gap-2.5"
          >
            <AuroraLogoMark />
            <div>
              <h1 className="text-xs font-bold tracking-[0.2em] text-white">
                AURORA
              </h1>
              <p className="text-[10px] font-medium text-zinc-500">
                AI ANNOTOPS
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <SidebarNavContent pathname={pathname} onNavigate={onClose} />
        <SidebarFooter />
      </aside>

      {/* Tablet Compact Sidebar */}
      <aside className="hidden md:flex xl:hidden fixed inset-y-0 left-0 z-30 w-[68px] flex-col border-r border-white/[0.07] bg-[#08080f]">
        <div className="flex h-14 items-center justify-center border-b border-white/[0.06]">
          <Link href="/dashboard" title="AURORA Dashboard">
            <AuroraLogoMark />
          </Link>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
          {allNavItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.name}
                className={`relative flex items-center justify-center rounded-lg p-2.5 transition-all ${
                  isActive
                    ? "bg-violet-500/[0.14] text-violet-300 shadow-[inset_0_1px_0_0_rgba(167,139,250,0.12)]"
                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-r-full bg-violet-400" />
                )}
                <Icon size={18} />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-center border-t border-white/[0.06] py-3">
          <span
            title="Cluster Online"
            className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]"
          />
        </div>
      </aside>

      {/* Desktop Full Sidebar */}
      <aside className="hidden xl:flex fixed inset-y-0 left-0 z-30 w-[248px] flex-col border-r border-white/[0.07] bg-[#08080f]">
        <div className="flex h-14 items-center justify-between border-b border-white/[0.06] px-4">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <AuroraLogoMark />
            <div>
              <h1 className="text-xs font-bold tracking-[0.2em] text-white">
                AURORA
              </h1>
              <p className="text-[10px] font-medium text-zinc-500">
                AI ANNOTOPS
              </p>
            </div>
          </Link>
          <span className="rounded-md border border-violet-500/25 bg-gradient-to-r from-violet-500/15 to-fuchsia-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-violet-200">
            PRO
          </span>
        </div>

        <SidebarNavContent pathname={pathname} />
        <SidebarFooter />
      </aside>
    </>
  );
}
