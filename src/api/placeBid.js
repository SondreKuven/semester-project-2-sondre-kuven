import { API_BASE_URL } from "./config.js";
import { getAuthHeaders } from "./authHeaders.js";

export async function placeBid(id, amount) {
  const response = await fetch(`${API_BASE_URL}/auction/listings/${encodeURIComponent(id)}/bids`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ amount }),
  });

  const result = await response.json();

  if (!response.ok) {
    const message = result.errors?.map((error) => error.message).join(", ") || "Could not place bid.";

    throw new Error(message);
  }

  return result.data;
}
