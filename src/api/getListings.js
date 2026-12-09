import { API_BASE_URL } from "./config.js";

export async function getListings(page = 1) {
  `${API_BASE_URL}/auction/listings?_active=trte&_bids=true&limit=12`;

  const response = await fetch(`${API_BASE_URL}/auction/listings?_active=true&_bids=true&limit=12&page=${page}&sort=created&sortOrder=desc`);

  if (!response.ok) {
    throw new Error("Failed to fetch auction listings");
  }

  const result = await response.json();

  return {
    listings: result.data,
    isLastPage: result.meta.isLastPage,
  };
}
