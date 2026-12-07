import { API_BASE_URL } from "./config";

export async function getListings() {
    const url = `${API_BASE_URL}/auction/listings?_active=trte&_bids=true&limit=12`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Failed to fetch auction listings");
    }

    const result = await response.json();

    return result.data;
}