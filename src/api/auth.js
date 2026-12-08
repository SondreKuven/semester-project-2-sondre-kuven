import { API_BASE_URL } from "./config.js";

async function authRequest(endpoint, userData) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
    });

    const result =  await response.json();

    if (!response.ok) {
        const message = result.errors?.map((error) => error.message).join(", ") || "Authentication failed.";

        throw new Error(message);
    }

    return result.data;
}

export function registerUser(userData) {
    return authRequest("/auth/register", userData);
}

export function loginUser(userData) {
    return authRequest("/auth/login", userData)
}