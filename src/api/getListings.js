import { API_BASE_URL } from "./config.js";

let activeListingsCache = null;

export async function getListings(page = 1, search = "", sort = "created", sortOrder = "desc", limit = 12) {
  if (search.trim()) {
    if (!activeListingsCache) {
      const allListings = [];
      let apiPage = 1;

      while (true) {
        const { listings, isLastPage } = await getListings(apiPage, "", "created", "desc", 100);

        allListings.push(...listings);

        if (isLastPage) break;
        apiPage++;
      }

      activeListingsCache = allListings;
    }

    const searchTerm = search.trim().toLowerCase();

    const matches = activeListingsCache
      .filter((listing) => {
        const text = `${listing.title || ""} ${listing.description || ""}`.toLowerCase();
        return new Date(listing.endsAt).getTime() > Date.now() && text.includes(searchTerm);
      })
      .sort((a, b) => {
        const difference = new Date(a[sort]) - new Date(b[sort]);
        return sortOrder === "asc" ? difference : -difference;
      });

    const start = (page - 1) * 12;

    return {
      listings: matches.slice(start, start + 12),
      isLastPage: start + 12 >= matches.length,
    };
  }
  const params = new URLSearchParams({
    limit: String(limit),
    page: String(page),
    sort,
    sortOrder,
    _active: "true",
    _bids: "true",
  });

  let endpoint = `${API_BASE_URL}/auction/listings`;

  const response = await fetch(`${endpoint}?${params}`);

  if (!response.ok) {
    throw new Error("Failed to fetch auction listings");
  }

  const result = await response.json();

  const activeListings = result.data.filter((listing) => {
    return new Date(listing.endsAt).getTime() > Date.now();
  });

  return {
    listings: activeListings,
    isLastPage: result.meta.isLastPage,
  };
}
