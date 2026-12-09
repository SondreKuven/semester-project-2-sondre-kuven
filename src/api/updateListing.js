import { API_BASE_URL } from "./config.js";
import { getAuthHeaders } from "./authHeaders.js";

export async function updateListing(id, listingData) {
  const response = await fetch(`${API_BASE_URL}/auction/listings/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(listingData),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const message = result?.error?.map((error) => error.message).join(", ") || "Could not update listing.";

    throw new Error(message);
  }

  return result?.data;
}
