"use client";

import { apiClient } from "./client";

export const tasksApi = {
  getTasks: async (params = {}) => {
    const response = await apiClient.get("/tasks", {
      params: Object.fromEntries(
        Object.entries(params).map(([key, value]) => [key, String(value)]),
      ),
    });

    return response.data;
  },

  getTaskById: async (id) => {
    const response = await apiClient.get(`/tasks/${id}`);
    return response.data;
  },

  updateTask: async (id, dto) => {
    const response = await apiClient.patch(`/tasks/${id}`, dto);
    return response.data;
  },

  deleteTask: async (id) => {
    const response = await apiClient.delete(`/tasks/${id}`);
    return response.data;
  },

  assignTask: async (id, assigneeId) => {
    const response = await apiClient.patch(`/tasks/${id}/assign`, {
      assignee: assigneeId,
    });

    return response.data;
  },

  unassignTask: async (id) => {
    const response = await apiClient.patch(`/tasks/${id}/unassign`);
    return response.data;
  },

  createTask: async (task) => {
    const response = await apiClient.post("/tasks", {
      title: task.title,
      type: task.type,
      priority: task.priority,
      status: "pending",
      annotationCount: 0,
      meta: task.meta,
    });

    return response.data;
  },

  saveTaskDraft: async (id, annotations, timeSpent) => {
    const response = await apiClient.patch(`/tasks/${id}/draft`, {
      annotations,
      timeSpent,
    });

    return response.data;
  },

  submitTask: async (id, annotations, timeSpent) => {
    const response = await apiClient.post(`/tasks/${id}/submit`, {
      annotations,
      timeSpent,
    });

    return response.data;
  },

  reviewTask: async (id, action, payload) => {
    const response = await apiClient.post(`/tasks/${id}/review`, {
      action,
      ...payload,
    });

    return response.data;
  },
};
