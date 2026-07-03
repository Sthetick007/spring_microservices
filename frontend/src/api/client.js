import { getToken } from "../lib/session.js";

export const USER_API = import.meta.env.VITE_USER_API || "http://localhost:8081";
export const DRIVER_API = import.meta.env.VITE_DRIVER_API || "http://localhost:8082";
export const BOOKING_API = import.meta.env.VITE_BOOKING_API || "http://localhost:8083";

export async function apiFetch(url, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(url, { ...options, headers });
  return res.json();
}
