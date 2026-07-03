import { USER_API } from "./client.js";
import { mockGetUser, mockLogin, mockRegisterUser } from "../lib/mockDb.js";

export async function registerUser(payload) {
  // --- REAL CALL (uncomment when backend is ready) ---
  // const res = await fetch(`${USER_API}/users/register`, {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(payload),
  // });
  // return res.json();

  // --- MOCK (active now) ---
  return mockRegisterUser(payload);
}

export async function loginUser(payload) {
  // --- REAL CALL (uncomment when backend is ready) ---
  // const res = await fetch(`${USER_API}/users/login`, {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(payload),
  // });
  // return res.json();

  // --- MOCK (active now) ---
  return mockLogin(payload);
}

export async function getUser(email) {
  // --- REAL CALL (uncomment when backend is ready) ---
  // const res = await fetch(`${USER_API}/users/${email}`);
  // return res.json();

  // --- MOCK (active now) ---
  return mockGetUser(email);
}
