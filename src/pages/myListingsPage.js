import { getMyListings } from "../api/getMyListings.js";
import { renderHeader } from "../components/header.js";

export async function renderMyListingsPage() {
  const app = document.querySelector("#app");

  app.innerHTML = /* HTML */ `
    ${renderHeader()}

    <main class="container py-5">
      <h1>My listings</h1>
      <p>Manage the auctions you've created</p>

      <p id="listings-status" role="status">Loading listings...</p>

      <div id="my-listings" class="row g3"></div>
    </main>
  `;

  const container = document.querySelector("#my-listings");
  const status = document.querySelector("#listings-status");

  try {
    const listings = await getMyListings();

    if (listings.length === 0) {
      status.textContent = "You haven't created any listings yet.";
      return;
    }

    status.textContent = "";

    listings.forEach((listing) => {
      const column = document.createElement("div");
      column.className = "col-12 col-md-6 col-lg-4";

      const card = document.createElement("div");
      card.className = "card p-3 h-100";

      const title = document.createElement("h2");
      title.className = "h5";
      title.textContent = listing.title;

      const image = document.createElement("img");
      const imageData = listing.media?.[0];

      image.src = imageData?.url || "${import.meta.env.BASE_URL}placeholder.svg";
      image.alt = imageData?.alt || listing.title || "Auction listing";
      image.className = "listing-image rounded mb-3";
      image.loading = "lazy";

      image.onerror = () => {
        image.onerror = null;
        image.src = "${import.meta.env.BASE_URL}placeholder.svg";
      };

      const link = document.createElement("a");
      link.href = `/?listing=${encodeURIComponent(listing.id)}`;
      link.className = "btn btn-primary";
      link.textContent = "View listing";

      card.append(image, title, link);
      column.append(card);
      container.append(column);
    });
  } catch (error) {
    console.error(error);
    status.setAttribute("role", "alert");
    status.textContent = "Could not load your listings.";
  }
}
