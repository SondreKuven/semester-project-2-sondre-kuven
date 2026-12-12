import { API_BASE_URL } from "./config.js";
import { getAuthHeaders } from "./authHeaders.js";
import { getUser } from "./authHeaders.js";

export async function getMyListings() {
    const user = getUser();

    if (!user?.name) {
        throw new Error("You must be logged in.");
    }

    const url = `${API_BASE_URL}/auction/profiles/${encodeURIComponent(user.name)}/listings?sort=created&sortOrder=desc`;

    const response = await fetch(url, {
        headers: getAuthHeaders(),
    });

    if(!response.ok) {
        throw new Error("Could not load your listings.");
    }

    const result = await response.json();
    return result.data;
}