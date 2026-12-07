import { API_BASE_URL } from "./config";

export async function getListing(id) {
  const url = `${API_BASE_URL}/auction/listings/${encodeURIComponent(id)}?_seller=true&_bids=true`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`failed to fetch listing: ${response.status}`);
  }

  const result = await response.json();

  return result.data;
}
