import axios from "axios";

const API_URL = "/api/auth";

const throwApiError = (error, fallbackMessage) => {
  const message =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallbackMessage;

  throw new Error(message);
};

export const authApi = {
  login: async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/login`, {
        email,
        password,
      });

      return response.data;
    } catch (error) {
      throwApiError(error, "Unable to sign in.");
    }
  },

  register: async (payload) => {
    try {
      const response = await axios.post(`${API_URL}/register`, payload);

      return response.data;
    } catch (error) {
      throwApiError(error, "Unable to create your account.");
    }
  },

  verifyOtp: async (email, otp) => {
    try {
      const response = await axios.post(`${API_URL}/verify-otp`, {
        email,
        otp,
      });

      return response.data;
    } catch (error) {
      throwApiError(error, "OTP verification failed.");
    }
  },
};
