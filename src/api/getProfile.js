import { API_BASE_URL } from "./config.js";
import { getAuthHeaders } from "./authHeaders.js";

export async function getProfile(name) {
  const response = await fetch(`${API_BASE_URL}/auction/profiles/${encodeURIComponent(name)}`, {
    headers: getAuthHeaders(),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.errors?.map((error) => error.message).join(", ") || "Could not load profile.");
  }

  return result.data;
}
