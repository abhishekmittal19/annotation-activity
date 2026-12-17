"use client";

import { apiClient } from "./client";

export const usersApi = {
  getUsers: async () => {
    const response = await apiClient.get("/users");
    const payload = response.data;

    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.users)) return payload.users;
    if (Array.isArray(payload?.items)) return payload.items;
    if (Array.isArray(payload?.data)) return payload.data;

    return [];
  },
};
