import axios from "axios";
import axiosInstance from "./axiosInstance";
import Cookies from "js-cookie";

export const setupInterceptors = () => {
  // Request interceptor to attach token from cookie
  axiosInstance.interceptors.request.use(
    (config) => {
      const token = Cookies.get("accessToken");
      console.log("[Request Interceptor] Token:", token ? "exists" : "missing");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error),
  );

  // Response interceptor (handles 401 and refresh)
  axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;
      //  Skip refresh for login endpoints
      if (originalRequest.url?.includes('/auth/login') || originalRequest.url?.includes('/auth/admin/login')) {
        return Promise.reject(error);
      }
      if (
        (error.response?.status === 401 || error.response?.status === 403) &&
        !originalRequest._retry &&
        !originalRequest.url.includes("/auth/refresh")
      ) {
        originalRequest._retry = true;
        try {
          const response = await axios.post(
            `${axiosInstance.defaults.baseURL}/auth/refresh`,
            {},
            { withCredentials: true },
          );
          const { accessToken } = response.data;
          Cookies.set("accessToken", accessToken, { expires: 15 / (24 * 60) });
          axiosInstance.defaults.headers.common["Authorization"] =
            `Bearer ${accessToken}`;
          originalRequest.headers["Authorization"] = `Bearer ${accessToken}`;
          return axiosInstance(originalRequest);
        } catch (refreshError) {
          Cookies.remove("accessToken");
          //Cookies.remove("refreshToken");
          Cookies.remove("user");
          Cookies.remove("role");
          window.location.href = "/login";
          return Promise.reject(refreshError);
        }
      }
      return Promise.reject(error);
    },
  );
};


