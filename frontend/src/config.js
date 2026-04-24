// frontend/src/config.js
// API configuration for the frontend

// Reads the API URL from the Vite environment variable.
// FIX #2: This code was always correct — the fix was setting
// VITE_API_URL in the Render dashboard so it's available at build time.
export const API_URL = import.meta.env.VITE_API_URL;

// Helper for making API requests
export const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_URL}${endpoint}`;

  const defaultHeaders = {
    "Content-Type": "application/json",
  };

  const token = localStorage.getItem("token");
  if (token) {
    defaultHeaders["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || "Something went wrong");
  }

  return response.json();
};
