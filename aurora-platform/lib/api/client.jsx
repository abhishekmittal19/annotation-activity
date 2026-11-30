import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "/api/backend",
  withCredentials: true,
});

export const apiClient = {
  get: async (url, config) => {
    console.log(url,config,"<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<10")
    const response = await axiosInstance.get(url, {
      params: config?.params,
    });

    return { data: response.data };
  },

  post: async (url, body) => {
    const response = await axiosInstance.post(url, body);
    return { data: response.data };
  },

  patch: async (url, body) => {
    const response = await axiosInstance.patch(url, body);
    return { data: response.data };
  },

  delete: async (url) => {
    const response = await axiosInstance.delete(url);
    return { data: response.data };
  },
};
