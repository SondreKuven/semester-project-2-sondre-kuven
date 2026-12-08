import { API_BASE_URL } from "./config.js"
import { getAuthHeaders } from "./authHeaders.js"

export async function createListing(listingData) {
    const response = await fetch (`${API_BASE_URL}/auction/listings`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(listingData)
    });

    const result = await response.json();

    if (!response.ok) {
        const message = 
            result.errors?.map((error) => error.message).join(", ") ||
            result.message ||
            "Could not create listing.";

        throw new Error(message);
    }

    return result.data;
}