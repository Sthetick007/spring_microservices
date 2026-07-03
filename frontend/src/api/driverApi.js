import { DRIVER_API } from "./client.js";
import {
  mockGetAvailableDrivers,
  mockRegisterDriver,
  mockToggleAvailability,
  mockUpdateLocation,
} from "../lib/mockDb.js";

export async function registerDriver(payload) {
  // --- REAL CALL (uncomment when backend is ready) ---
  // const res = await fetch(`${DRIVER_API}/api/drivers/register`, {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(payload),
  // });
  // return res.json();

  // --- MOCK (active now) ---
  return mockRegisterDriver(payload);
}

export async function toggleAvailability(userId) {
  // --- REAL CALL (uncomment when backend is ready) ---
  // const res = await fetch(`${DRIVER_API}/api/drivers/availability/${userId}`, {
  //   method: "PUT",
  // });
  // return res.json();

  // --- MOCK (active now) ---
  return mockToggleAvailability(userId);
}

export async function updateLocation(userId, payload) {
  // --- REAL CALL (uncomment when backend is ready) ---
  // const res = await fetch(`${DRIVER_API}/api/drivers/location/${userId}`, {
  //   method: "PUT",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(payload),
  // });
  // return res.json();

  // --- MOCK (active now) ---
  return mockUpdateLocation(userId, payload);
}

export async function getAvailableDrivers() {
  // --- REAL CALL (uncomment when backend is ready) ---
  // const res = await fetch(`${DRIVER_API}/api/drivers/available`);
  // return res.json();

  // --- MOCK (active now) ---
  return mockGetAvailableDrivers();
}
