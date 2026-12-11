import { API_BASE_URL } from "./config.js";
import { getAuthHeaders, getUser } from "./authHeaders.js";

export async function getMyBids() {
  const user = getUser();

  if (!user?.name) {
    throw new Error("You must bee logged in.");
  }

  const response = await fetch(`${API_BASE_URL}/auction/profiles/${encodeURIComponent(user.name)}/bids?_listings=true`, {
    headers: getAuthHeaders(),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.errors?.map((error) => error.message).join(", ") || "Could not load you bids.");
  }

  return result.data;
}
