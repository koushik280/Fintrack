// import axios from "axios";
// import { store } from "../store/store";
// import { setAccessToken } from "../store/slices/authSlice";
// const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// const axiosInstance = axios.create({
//   baseURL, // all requests will use this base URL
//   withCredentials: true, // automatically send cookies (e.g., httpOnly refreshToken) with every request
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

// // Add a response interceptor to handle errors globally
// // Response interceptor to handle 401 and try refresh token

// axiosInstance.interceptors.response.use(
//   // For successful responses, simply return the response object
//   (response) => response,
//   // For errors, we handle them asynchronously
//   async (error) => {
//     // Store the original request configuration (url, headers, etc.)
//     const originalRequest = error.config;
//     // Check if the error status is 401 (Unauthorized) AND we haven't already tried to refresh the token
//     if (error.response?.status === 401 && !originalRequest._retry) {
//       // Mark this request as "retried" to avoid infinite loops
//       originalRequest._retry = true;
//       try {
//         // Attempt to get a new access token by calling the refresh endpoint.
//         // We use a separate axios.post (not the axiosInstance) to avoid triggering the interceptor again.
//         const response = await axios.post(
//           `${baseURL}/auth/refresh`,
//           {},
//           { withCredentials: true },
//         );
//         // Extract the new access token from the response data
//         const { accessToken } = response.data;
//         // Dispatch the action to update the token in the Redux store
//         store.dispatch(setAccessToken(accessToken));
//         // Update the default Authorization header for all future requests made by axiosInstance
//         axiosInstance.defaults.headers.common["Authorization"] =
//           `Bearer ${accessToken}`;
//         // Attach the new token to the original failed request's headers
//         originalRequest.headers["Authorization"] = `Bearer ${accessToken}`;
//         // Retry the original request with the updated headers and return its promise
//         return axiosInstance(originalRequest);
//       } catch (refreshError) {
//         // If the refresh request itself fails (e.g., refresh token expired/invalid),
//         // redirect the user to the login page.
//         window.location.href = "/login";
//         // For any other error (non‑401 or already retried), simply reject the promise
//         return Promise.reject(refreshError);
//       }
//     }
//     return Promise.reject(error);
//   },
// );

// export default axiosInstance;

