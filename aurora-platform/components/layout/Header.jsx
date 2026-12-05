"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckSquare,
  ClipboardCheck,
  Command,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Users,
  Workflow,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { useAppDispatch, useAppSelector } from "@/store";
import { logout } from "@/store/authSlice";
import { notificationsApi } from "@/lib/api/notifications";

const QUICK_ROUTES = [
  { name: "Dashboard Overview", href: "/dashboard", icon: LayoutDashboard, group: "Operations" },
  { name: "Projects & Datasets", href: "/projects", icon: FolderKanban, group: "Operations" },
  { name: "Create New Project", href: "/projects/new", icon: FolderKanban, group: "Operations" },
  { name: "Task Operations", href: "/tasks", icon: CheckSquare, group: "Operations" },
  { name: "Annotation Studio", href: "/annotation", icon: Workflow, group: "Workspaces" },
  { name: "QA Review Console", href: "/review", icon: ClipboardCheck, group: "Workspaces" },
  { name: "Analytics & Telemetry", href: "/analytics", icon: BarChart3, group: "Intelligence" },
  { name: "Team Roster", href: "/team", icon: Users, group: "Intelligence" },
  { name: "Workspace Settings", href: "/settings", icon: Settings, group: "System" },
];

const ROUTE_LABELS = {
  "/dashboard": "Operations Overview",
  "/projects": "Projects",
  "/projects/new": "New Project",
  "/tasks": "Task Management",
  "/annotation": "Annotation Studio",
  "/review": "QA Review",
  "/analytics": "Analytics",
  "/team": "Team Roster",
  "/settings": "Settings",
};

function getInitials(name) {
  if (!name) return "AU";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Header({ onMenuClick }) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isNotificationsLoading, setIsNotificationsLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");

  const userMenuRef = useRef(null);
  const notificationRef = useRef(null);

  const pageTitle = useMemo(() => {
    if (ROUTE_LABELS[pathname]) return ROUTE_LABELS[pathname];
    if (pathname.startsWith("/tasks/")) return "Task Inspector";
    if (pathname.startsWith("/projects/")) return "Project Details";
    return "Aurora Workspace";
  }, [pathname]);

  const filteredRoutes = useMemo(() => {
    const q = commandQuery.trim().toLowerCase();
    if (!q) return QUICK_ROUTES;
    return QUICK_ROUTES.filter(
      (route) =>
        route.name.toLowerCase().includes(q) ||
        route.group.toLowerCase().includes(q) ||
        route.href.toLowerCase().includes(q),
    );
  }, [commandQuery]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsCommandOpen((prev) => !prev);
        setCommandQuery("");
      } else if (event.key === "Escape") {
        setIsCommandOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const target = event.target;

      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setIsUserMenuOpen(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(target)
      ) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const loadNotifications = useCallback(async () => {
    setIsNotificationsLoading(true);
    setNotificationError("");

    try {
      const result = await notificationsApi.getAll();
      setNotifications(result.data);
      setUnreadCount(result.unreadCount);
    } catch (error) {
      console.error("Failed to load notifications:", error);
      setNotificationError("Unable to load notifications.");
    } finally {
      setIsNotificationsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      if (user) {
        void loadNotifications();
      } else {
        setNotifications([]);
        setUnreadCount(0);
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [user, loadNotifications]);

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout request failed");
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      dispatch(logout());
      setIsUserMenuOpen(false);
      setIsNotificationsOpen(false);
      router.replace("/login");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      await loadNotifications();
    } catch (error) {
      console.error("Failed to mark all as read:", error);
      setNotificationError("Unable to update notifications.");
    }
  };

  const handleNotificationClick = async (notification) => {
    if (notification.isRead) return;

    try {
      await notificationsApi.markAsRead(notification._id);
      await loadNotifications();
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      setNotificationError("Unable to update notification.");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-white/[0.06] bg-[#05050a]/80 px-3 backdrop-blur-xl sm:px-5 lg:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation"
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white xl:hidden"
          >
            <Menu size={18} />
          </button>

          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="text-zinc-500 font-medium">Aurora</span>
            <span className="text-zinc-700">/</span>
            <span className="font-semibold text-zinc-200 truncate">
              {pageTitle}
            </span>
          </div>

          <div className="ml-0 sm:ml-4 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => {
                setIsCommandOpen(true);
                setCommandQuery("");
              }}
              className="group flex w-full items-center justify-between rounded-lg border border-white/[0.07] bg-[#0b0b13] px-3 py-1.5 text-xs text-zinc-400 transition-all hover:border-violet-500/35 hover:text-zinc-200"
            >
              <span className="flex items-center gap-2 truncate">
                <Search size={14} className="shrink-0 text-zinc-500 group-hover:text-violet-400 transition-colors" />
                <span className="truncate">Jump to workspace, tasks, projects...</span>
              </span>
              <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                <Command size={10} />K
              </kbd>
            </button>
          </div>
        </div>

        <div className="ml-3 flex shrink-0 items-center gap-2">
          <div ref={notificationRef} className="relative">
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={isNotificationsOpen}
              onClick={() => {
                const opening = !isNotificationsOpen;
                setIsNotificationsOpen(opening);
                setIsUserMenuOpen(false);
                if (opening) {
                  void loadNotifications();
                }
              }}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.02] text-zinc-400 transition-colors hover:border-violet-500/30 hover:bg-white/[0.06] hover:text-white"
            >
              <Bell size={16} />

              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-r from-fuchsia-500 to-rose-500 px-1 text-[10px] font-bold text-white shadow-sm shadow-fuchsia-500/40">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border border-white/[0.1] bg-[#12111d]/95 shadow-2xl backdrop-blur-xl sm:w-96">
                <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-semibold text-white">
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-violet-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-violet-300">
                        {unreadCount} new
                      </span>
                    )}
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleMarkAllRead()}
                      className="text-[11px] font-medium text-violet-400 transition-colors hover:text-violet-300"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-96 overflow-y-auto">
                  {isNotificationsLoading ? (
                    <p className="p-4 text-xs text-zinc-400">
                      Loading notifications...
                    </p>
                  ) : notificationError ? (
                    <p className="p-4 text-xs text-rose-400">
                      {notificationError}
                    </p>
                  ) : notifications.length === 0 ? (
                    <div className="px-6 py-8 text-center">
                      <Bell size={20} className="mx-auto mb-2 text-zinc-600" />
                      <p className="text-xs font-medium text-zinc-300">
                        You&apos;re all caught up
                      </p>
                      <p className="mt-1 text-[11px] text-zinc-500">
                        No unread pipeline alerts right now.
                      </p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <button
                        key={notification._id}
                        type="button"
                        onClick={() => void handleNotificationClick(notification)}
                        className={`w-full border-b border-white/[0.05] px-4 py-3 text-left transition-colors hover:bg-white/[0.04] ${
                          notification.isRead ? "opacity-65" : "bg-violet-500/[0.06]"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {!notification.isRead && (
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400 shadow-[0_0_6px_rgba(167,139,250,0.9)]" />
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-zinc-200">
                              {notification.title}
                            </p>

                            <p className="mt-1 text-[11px] text-zinc-400 leading-relaxed">
                              {notification.message}
                            </p>

                            <p className="mt-1.5 font-mono text-[10px] text-zinc-500">
                              {new Date(notification.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="hidden h-5 w-px bg-white/[0.08] sm:block" />

          <div ref={userMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsUserMenuOpen((open) => !open);
                setIsNotificationsOpen(false);
              }}
              aria-expanded={isUserMenuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 rounded-lg border border-white/[0.07] bg-white/[0.02] p-1 pr-2.5 transition-colors hover:border-violet-500/30 hover:bg-white/[0.05]"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-violet-500 via-fuchsia-500 to-emerald-400 text-[11px] font-bold text-white">
                {getInitials(user?.name)}
              </div>

              <div className="hidden text-left sm:block">
                <p className="text-xs font-medium leading-tight text-zinc-200">
                  {user?.name || "User"}
                </p>

                <p className="text-[10px] font-medium capitalize leading-tight text-zinc-500">
                  {user?.role || "Operator"}
                </p>
              </div>
            </button>

            {isUserMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-white/[0.1] bg-[#12111d]/95 shadow-2xl backdrop-blur-xl"
              >
                <div className="border-b border-white/[0.06] px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-zinc-100">
                      {user?.name || "User"}
                    </p>
                    <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-violet-300">
                      {user?.role || "USER"}
                    </span>
                  </div>

                  {user?.email && (
                    <p className="mt-1 break-all text-[11px] text-zinc-400">
                      {user.email}
                    </p>
                  )}
                </div>

                <div className="p-1.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      router.push("/settings");
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    <Settings size={14} />
                    <span>Workspace Settings</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleLogout()}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-rose-300 transition-colors hover:bg-rose-500/10 hover:text-rose-200"
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {isCommandOpen && (
        <div
          onClick={() => setIsCommandOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-violet-500/25 bg-[#12111d] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3">
              <Search size={16} className="text-violet-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Type a page or workspace name..."
                className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsCommandOpen(false)}
                className="rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 hover:text-white"
              >
                ESC
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filteredRoutes.length === 0 ? (
                <p className="py-8 text-center text-xs text-zinc-500">
                  No matching destinations.
                </p>
              ) : (
                filteredRoutes.map((route) => {
                  const Icon = route.icon;
                  return (
                    <button
                      key={route.href}
                      type="button"
                      onClick={() => {
                        setIsCommandOpen(false);
                        router.push(route.href);
                      }}
                      className="group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-violet-500/[0.1]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.07] bg-[#07070d] text-zinc-400 group-hover:border-violet-500/35 group-hover:text-violet-300">
                          <Icon size={14} />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-zinc-200 group-hover:text-white">
                            {route.name}
                          </p>
                          <p className="text-[10px] text-zinc-500">
                            {route.group}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        size={14}
                        className="text-zinc-600 transition-transform group-hover:translate-x-0.5 group-hover:text-violet-300"
                      />
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
