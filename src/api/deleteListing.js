import { API_BASE_URL } from "./config.js";
import { getAuthHeaders } from "./authHeaders.js";

export async function deleteListing(id) {
  const response = await fetch(`${API_BASE_URL}/auction/listings/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const result = await response.json().catch(() => null);

    throw new Error(result?.errors?.[0]?.message || "Could not delete listing.");
  }
}
