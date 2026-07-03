import { BOOKING_API } from "./client.js";
import { mockCompleteRide, mockConfirmBooking, mockRequestRide } from "../lib/mockDb.js";

export async function requestRide(payload) {
  // --- REAL CALL (uncomment when backend is ready) ---
  // const res = await fetch(`${BOOKING_API}/api/bookings/request`, {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(payload),
  // });
  // return res.json();

  // --- MOCK (active now) ---
  return mockRequestRide(payload);
}

export async function confirmBooking(bookingId, driverId) {
  // --- REAL CALL (uncomment when backend is ready) ---
  // const res = await fetch(`${BOOKING_API}/api/bookings/confirm/${bookingId}/${driverId}`, {
  //   method: "PUT",
  // });
  // return res.json();

  // --- MOCK (active now) ---
  return mockConfirmBooking(bookingId, driverId);
}

export async function completeRide(bookingId) {
  // --- REAL CALL (uncomment when backend is ready) ---
  // const res = await fetch(`${BOOKING_API}/api/bookings/complete/${bookingId}`, {
  //   method: "PUT",
  // });
  // return res.json();

  // --- MOCK (active now) ---
  return mockCompleteRide(bookingId);
}
