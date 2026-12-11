import { API_BASE_URL } from "./config.js";
import { getAuthHeaders } from "./authHeaders.js";

export async function updateProfile(name, profileData) {
  const response = await fetch(`${API_BASE_URL}/auction/profiles/${encodeURIComponent(name)}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(profileData),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.errors?.map((error) => error.message).join(", ") || "Could not update profile.");
  }

  return result.data;
}
