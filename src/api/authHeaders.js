export function getUser() {
  return JSON.parse(sessionStorage.getItem("campusbid_user") || "null");
}

export function getAuthHeaders() {
  const user = getUser();

  if (!user?.accessToken) {
    throw new Error("You must be logged in.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${user.accessToken}`,
    "X-Noroff-API-Key": import.meta.env.VITE_NOROFF_API_KEY,
  };
}
