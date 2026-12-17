"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tasksApi } from "@/lib/api/tasks";
import { usersApi } from "@/lib/api/users";
import { toBackendTaskPriority, toBackendTaskType } from "@/types/task";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useAppSelector } from "@/store";
import {
  Search,
  Filter,
  Plus,
  ChevronLeft,
  ChevronRight,
  Eye,
  CheckSquare,
  Sparkles,
  Pencil,
  Trash2,
  UserPlus,
  UserMinus,
  X,
} from "lucide-react";
import { Toast } from "@/components/shared/Toast";

const PAGE_SIZE = 20;

export function TaskManagementTable() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedPriority, setSelectedPriority] = useState("ALL");
  const [page, setPage] = useState(1);

  const [showCreateModal, setShowCreateModal] = useState(false);
  console.log(showCreateModal);
  const [newTitle, setNewTitle] = useState("");
  const [newDataset, setNewDataset] = useState("Autonomous Perception v4");
  const [newPriority, setNewPriority] = useState("HIGH");
  const [newType, setNewType] = useState("IMAGE_BOUNDING_BOX");

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPriority, setEditPriority] = useState("MEDIUM");
  const [editType, setEditType] = useState("IMAGE_BOUNDING_BOX");
  const [isUpdating, setIsUpdating] = useState(false);

  const [deletingTask, setDeletingTask] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assigningTask, setAssigningTask] = useState(null);
  console.log(assigningTask);
  const [selectedAssignee, setSelectedAssignee] = useState("");
  console.log(selectedAssignee, "<<<<<<<<<<<<<<<<58");
  const [users, setUsers] = useState([]);
  const [isAssigning, setIsAssigning] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  const [notification, setNotification] = useState({
    message: "",
    type: "error",
  });

  const {
    data: taskResponse,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["tasks", page, selectedStatus, selectedPriority],
    queryFn: () =>
      tasksApi.getTasks({
        page,
        pageSize: PAGE_SIZE,
        ...(selectedStatus !== "ALL" ? { status: selectedStatus } : {}),
        ...(selectedPriority !== "ALL" ? { priority: selectedPriority } : {}),
      }),
  });

  const tasks = taskResponse?.items ?? [];
  const total = taskResponse?.total ?? 0;

  const filteredTasks = tasks.filter((task) => {
    const searchTerm = search.toLowerCase().trim();
    if (!searchTerm) return true;
    return (
      task.title?.toLowerCase().includes(searchTerm) ||
      task.id?.toLowerCase().includes(searchTerm) ||
      task.datasetName?.toLowerCase().includes(searchTerm)
    );
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleStatusChange = (value) => {
    setSelectedStatus(value || "ALL");
    setPage(1);
  };

  const handlePriorityChange = (value) => {
    setSelectedPriority(value || "ALL");
    setPage(1);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      await tasksApi.createTask({
        title: newTitle.trim(),
        type: toBackendTaskType(newType),
        priority: toBackendTaskPriority(newPriority),
        annotationCount: 0,
        meta: {
          source: newDataset,
          imageUrl:
            "https://images.unsplash.com/photo-1508974239320-0a029497e820?w=1200&q=80",
        },
      });

      setShowCreateModal(false);
      setNewTitle("");
      setNotification({
        message: "Task created successfully!",
        type: "success",
      });
      await refetch();
    } catch (error) {
      console.error("Failed to create task:", error);
      setNotification({
        message: "Failed to create task.",
        type: "error",
      });
    }
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setEditTitle(task.title || "");
    setEditPriority(task.priority || "MEDIUM");
    setEditType(
      task.type === "TEXT_CLASSIFICATION"
        ? "TEXT_CLASSIFICATION"
        : "IMAGE_BOUNDING_BOX",
    );
    setShowEditModal(true);
  };

  const handleUnassignTask = async (task) => {
    try {
      await tasksApi.unassignTask(task.id);
      await queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setNotification({
        message: "Task unassigned.",
        type: "success",
      });
    } catch (error) {
      console.error("Failed to unassign task:", error);
      setNotification({
        message: "Failed to unassign task.",
        type: "error",
      });
    }
  };

  const closeEditModal = () => {
    if (isUpdating) return;
    setShowEditModal(false);
    setEditingTask(null);
    setEditTitle("");
    setEditPriority("MEDIUM");
    setEditType("IMAGE_BOUNDING_BOX");
  };

  const handleEditTask = async (e) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim()) return;

    try {
      setIsUpdating(true);
      await tasksApi.updateTask(editingTask.id, {
        title: editTitle.trim(),
        type:
          editType === "IMAGE_BOUNDING_BOX" ||
          editType === "POLYGON_SEGMENTATION" ||
          editType === "KEYPOINT_POSE"
            ? "image"
            : "text",
        priority: editPriority.toLowerCase(),
      });
      closeEditModal();
      setNotification({
        message: "Task updated successfully!",
        type: "success",
      });
      await refetch();
    } catch (error) {
      console.error("Failed to update task:", error);
      setNotification({
        message: "Failed to update task.",
        type: "error",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!deletingTask) return;

    try {
      setIsDeleting(true);
      await tasksApi.deleteTask(deletingTask.id);
      setDeletingTask(null);
      await queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setNotification({
        message: "Task deleted.",
        type: "success",
      });
    } catch (error) {
      console.error("Failed to delete task:", error);
      setNotification({
        message: "Failed to delete task.",
        type: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const loadUsers = async () => {
    try {
      setIsLoadingUsers(true);
      const allUsers = await usersApi.getUsers();
      console.log("Raw allUsers:", allUsers);

      const userList = Array.isArray(allUsers)
        ? allUsers
        : allUsers?.users || allUsers?.items || allUsers?.data || [];
      console.log(Boolean(userList));

      const annotators = userList.filter(
        (user) => user?.role?.toLowerCase() === "user",
      );
      console.log(annotators, "249");
      setUsers(annotators);
    } catch (error) {
      console.error("Failed to load annotators:", error);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const openAssignModal = async (task) => {
    console.log(task, "<<<<<<<<<<<<<<<<<<<257");
    setAssigningTask(task);
    setSelectedAssignee("");
    setShowAssignModal(true);
    await loadUsers();
  };

  const handleAssignTask = async () => {
    if (!assigningTask?.id || !selectedAssignee) return;

    try {
      setIsAssigning(true);
      await tasksApi.assignTask(assigningTask.id, selectedAssignee);
      setNotification({
        message: "Task assigned successfully!",
        type: "success",
      });
      setShowAssignModal(false);
      setAssigningTask(null);
      await refetch();
    } catch (error) {
      console.error("Failed to assign task:", error);
      setNotification({
        message:
          error.response?.status === 403
            ? "You don't have permission to assign tasks. Please contact your admin or manager."
            : error.response?.data?.message ||
              "Unable to assign task. Please try again.",
        type: "error",
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.role?.toLowerCase() === "admin";
  console.log(isAdmin, "<<<<<<<<<<<<<<<<<<<<<<292");

  return (
    <div className="space-y-5">
      <Toast
        message={notification.message}
        type={notification.type}
        onClose={() => setNotification({ message: "", type: "error" })}
      />

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/25 bg-violet-500/12 text-violet-300">
              <CheckSquare className="h-4 w-4" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Task Operations &amp; Lifecycle
            </h1>
            <span className="rounded-full border border-white/[0.08] bg-[#0b0b13] px-2.5 py-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
              {total.toLocaleString()} total
            </span>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Batch allocation, status filtering, assignee orchestration, and
            lifecycle inspection.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500"
          >
            <Plus className="h-4 w-4" />
            <span>Create Task Batch</span>
          </button>
        )}
      </div>
      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-3.5 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by task ID, title, dataset..."
            className="w-full rounded-lg border border-white/[0.07] bg-[#07070d] py-2 pl-9 pr-3 text-xs text-zinc-200 placeholder:text-zinc-500 transition-colors focus:border-violet-500/60 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-[#07070d] px-2.5 py-1.5">
            <Filter className="h-3.5 w-3.5 text-zinc-500" />
            <select
              value={selectedStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="bg-transparent text-xs text-zinc-200 focus:outline-none"
            >
              <option value="ALL" className="bg-[#0b0b13]">
                All Statuses
              </option>
              <option value="PENDING" className="bg-[#0b0b13]">
                Pending
              </option>
              <option value="ASSIGNED" className="bg-[#0b0b13]">
                Assigned
              </option>
              <option value="IN_PROGRESS" className="bg-[#0b0b13]">
                In Progress
              </option>
              <option value="SUBMITTED" className="bg-[#0b0b13]">
                Submitted
              </option>
              <option value="UNDER_REVIEW" className="bg-[#0b0b13]">
                Under Review
              </option>
              <option value="APPROVED" className="bg-[#0b0b13]">
                Approved
              </option>
              <option value="REJECTED" className="bg-[#0b0b13]">
                Rejected
              </option>
              <option value="REWORK_REQUIRED" className="bg-[#0b0b13]">
                Rework Required
              </option>
              <option value="COMPLETED" className="bg-[#0b0b13]">
                Completed
              </option>
            </select>
          </div>

          <div className="rounded-lg border border-white/[0.07] bg-[#07070d] px-2.5 py-1.5">
            <select
              value={selectedPriority}
              onChange={(e) => handlePriorityChange(e.target.value)}
              className="bg-transparent text-xs text-zinc-200 focus:outline-none"
            >
              <option value="ALL" className="bg-[#0b0b13]">
                All Priorities
              </option>
              <option value="HIGH" className="bg-[#0b0b13]">
                High
              </option>
              <option value="MEDIUM" className="bg-[#0b0b13]">
                Medium
              </option>
              <option value="LOW" className="bg-[#0b0b13]">
                Low
              </option>
            </select>
          </div>
        </div>
      </div>

      {isError && (
        <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs text-rose-300">
          Failed to load tasks from the backend.
        </div>
      )}

      {/* Task Data Table */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0b0b13] shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/[0.06] bg-[#07070d] text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3.5">Task ID</th>
                <th className="px-4 py-3.5">Title &amp; Dataset</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Lifecycle Status</th>
                <th className="px-4 py-3.5">Assignee</th>
                <th className="px-4 py-3.5">Rev</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.05]">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-4">
                      <div className="h-3.5 w-20 rounded bg-white/[0.06]" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-3.5 w-52 rounded bg-white/[0.06]" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-5 w-14 rounded-full bg-white/[0.06]" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-5 w-24 rounded-full bg-white/[0.06]" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-3.5 w-24 rounded bg-white/[0.06]" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-3.5 w-8 rounded bg-white/[0.06]" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="ml-auto h-7 w-28 rounded-lg bg-white/[0.06]" />
                    </td>
                  </tr>
                ))
              ) : filteredTasks.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-xs text-zinc-500"
                  >
                    No tasks found matching your active filters.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => {
                  const priorityUpper = String(
                    task.priority || "",
                  ).toUpperCase();
                  const priorityBadge =
                    priorityUpper === "URGENT"
                      ? "border-rose-500/30 bg-rose-500/12 text-rose-300"
                      : priorityUpper === "HIGH"
                        ? "border-amber-500/30 bg-amber-500/12 text-amber-300"
                        : "border-white/[0.1] bg-white/[0.04] text-zinc-300";

                  return (
                    <tr
                      key={task.id}
                      className="transition-colors hover:bg-violet-500/[0.04]"
                    >
                      <td className="px-4 py-3.5 font-mono font-semibold text-violet-300 whitespace-nowrap">
                        <Link
                          href={`/tasks/${task.id}`}
                          className="hover:underline"
                        >
                          {task.id}
                        </Link>
                      </td>

                      <td className="px-4 py-3.5 min-w-[200px]">
                        <Link
                          href={`/tasks/${task.id}`}
                          className="font-medium text-zinc-100 hover:text-violet-300 transition-colors"
                        >
                          {task.title}
                        </Link>
                        <p className="mt-0.5 text-[11px] text-zinc-500">
                          {task.datasetName}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${priorityBadge}`}
                        >
                          {task.priority}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <StatusBadge status={task.status} size="sm" />
                      </td>

                      <td className="px-4 py-3.5 text-zinc-300">
                        {task.assigneeName || task.assigneeId || (
                          <span className="text-zinc-500">Unassigned</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 font-mono text-zinc-400 tabular-nums">
                        v{task.revisionVersion ?? 1}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {task.assigneeId ? (
                            <button
                              type="button"
                              onClick={() => handleUnassignTask(task)}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-300 transition-colors hover:bg-amber-500/20"
                            >
                              <UserMinus className="h-3 w-3" />
                              Unassign
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openAssignModal(task)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
                            >
                              <UserPlus className="h-3 w-3" />
                              Assign
                            </button>
                          )}

                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => openEditModal(task)}
                              className="inline-flex items-center gap-1 rounded-lg border border-violet-500/25 bg-violet-500/10 px-2.5 py-1.5 text-[11px] font-medium text-violet-300 transition-colors hover:bg-violet-500/20"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                          )}

                          <Link
                            href={`/tasks/${task.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition-colors hover:border-violet-500/35 hover:bg-white/[0.08]"
                          >
                            <Eye className="h-3 w-3 text-violet-300" />
                            Inspect
                          </Link>

                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => setDeletingTask(task)}
                              className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                              title="Delete task"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-white/[0.06] bg-[#07070d] px-4 py-3">
          <p className="font-mono text-[11px] text-zinc-500 tabular-nums">
            Page <span className="text-zinc-200 font-medium">{page}</span> of{" "}
            <span className="text-zinc-200 font-medium">{totalPages}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page === 1 || isLoading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0b0b13] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>

            <button
              type="button"
              disabled={page >= totalPages || isLoading}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0b0b13] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Assign Task Modal */}
      {showAssignModal && assigningTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-violet-500/20 bg-[#12111d] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Assign Annotation Task
                </h3>
                <p className="mt-1 font-mono text-[11px] text-violet-300">
                  {assigningTask.id}
                </p>
                <p className="mt-2 text-xs text-zinc-400">
                  {assigningTask.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAssignModal(false);
                  setAssigningTask(null);
                }}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Select Annotator
              </label>
              <select
                value={selectedAssignee}
                onChange={(e) => setSelectedAssignee(e.target.value)}
                disabled={isLoadingUsers || isAssigning}
                className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3 py-2.5 text-xs text-zinc-200 focus:border-violet-500/60 focus:outline-none"
              >
                <option value="">
                  {isLoadingUsers
                    ? "Loading annotators..."
                    : "Select an annotator"}
                </option>
                {users.map((u) => {
                  const userId = u._id || u.id;
                  return (
                    <option key={userId} value={userId}>
                      {u.name} — {u.email}
                    </option>
                  );
                })}
              </select>
            </div>

            {!isLoadingUsers && users.length === 0 && (
              <p className="text-xs text-amber-400">
                No annotators are available.
              </p>
            )}

            <div className="flex justify-end gap-2.5 border-t border-white/[0.06] pt-4">
              <button
                type="button"
                disabled={isAssigning}
                onClick={() => {
                  setShowAssignModal(false);
                  setAssigningTask(null);
                }}
                className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.08] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isAssigning || isLoadingUsers || !selectedAssignee}
                onClick={handleAssignTask}
                className="rounded-lg bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500 disabled:opacity-50"
              >
                {isAssigning ? "Assigning..." : "Assign Task"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Task Modal */}
      {deletingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-rose-500/20 bg-[#12111d] p-5 sm:p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10">
                <Trash2 className="h-4 w-4 text-rose-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Delete Task
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                  {deletingTask.id}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-zinc-300 leading-relaxed">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-white">
                {deletingTask.title}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-5 flex justify-end gap-2.5 border-t border-white/[0.06] pt-4">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingTask(null)}
                className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.08] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteTask}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete Task"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreateTask}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-violet-500/20 bg-[#12111d] p-5 sm:p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Sparkles className="h-4 w-4 text-violet-400" />
                Create New Annotation Task
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="mb-1.5 block font-medium text-zinc-300">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Camera Front 4K - Urban Sequence #109"
                  className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3 py-2 text-zinc-200 focus:border-violet-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-zinc-300">
                  Dataset Name
                </label>
                <input
                  type="text"
                  value={newDataset}
                  onChange={(e) => setNewDataset(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3 py-2 text-zinc-200 focus:border-violet-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-zinc-300">
                  Annotation Type
                </label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3 py-2 text-zinc-200 focus:border-violet-500/60 focus:outline-none"
                >
                  <option value="IMAGE_BOUNDING_BOX">Image Bounding Box</option>
                  <option value="POLYGON_SEGMENTATION">
                    Polygon Segmentation
                  </option>
                  <option value="TEXT_CLASSIFICATION">
                    Text Classification
                  </option>
                  <option value="KEYPOINT_POSE">Keypoint Pose</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-zinc-300">
                  Priority
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3 py-2 text-zinc-200 focus:border-violet-500/60 focus:outline-none"
                >
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-white/[0.06] pt-4">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500"
              >
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Task Modal */}
      {showEditModal && editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleEditTask}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-violet-500/20 bg-[#12111d] p-5 sm:p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Pencil className="h-4 w-4 text-violet-400" />
                  Edit Annotation Task
                </h3>
                <p className="mt-1 font-mono text-[11px] text-violet-300">
                  {editingTask.id}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="mb-1.5 block font-medium text-zinc-300">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3 py-2 text-zinc-200 focus:border-violet-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-zinc-300">
                  Annotation Type
                </label>
                <select
                  value={editType}
                  onChange={(e) => setEditType(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3 py-2 text-zinc-200 focus:border-violet-500/60 focus:outline-none"
                >
                  <option value="IMAGE_BOUNDING_BOX">Image Bounding Box</option>
                  <option value="POLYGON_SEGMENTATION">
                    Polygon Segmentation
                  </option>
                  <option value="TEXT_CLASSIFICATION">
                    Text Classification
                  </option>
                  <option value="KEYPOINT_POSE">Keypoint Pose</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-zinc-300">
                  Priority
                </label>
                <select
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3 py-2 text-zinc-200 focus:border-violet-500/60 focus:outline-none"
                >
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-white/[0.06] pt-4">
              <button
                type="button"
                disabled={isUpdating}
                onClick={closeEditModal}
                className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.08] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdating || !editTitle.trim()}
                className="rounded-lg bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500 disabled:opacity-50"
              >
                {isUpdating ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
