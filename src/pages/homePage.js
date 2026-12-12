import { getListings } from "../api/getListings.js";
import { renderHeader } from "../components/header.js";

export async function renderHomePage() {
  const app = document.querySelector("#app");

  app.innerHTML = /* HTML */ `
    ${renderHeader()}

    <main>
      <section class="container home-hero">
        <p class="hero-eyebrow">The student marketplace</p>
        <h1 class="hero-title">Good finds deserve a second life.</h1>
        <p class="hero-description">Discover unique items from other students.</p>
        <a href="#listing-heading" class="btn btn-primary btn-lg">Explore auction</a>
      </section>

      <section class="container pb-5" aria-labelledby="listing-heading">
        <h2 id="listing-heading">Explore auctions</h2>

        <form action="" id="search-form" class="d-flex gap-2 my-4">
          <label for="search-input" class="visually-hidden">Search auction</label>
          <input type="search" id="search-input" class="form-control" placeholder="Search for items..." />
          <button type="submit" class="btn btn-primary">Search</button>
        </form>

        <div class="d-flex justify-content-end mb-4">
          <div>
            <label for="sort-select" class="form-label">Sort by</label>
            <select id="sort-select" class="form-select">
              <option value="created-desc">Newest first</option>
              <option value="created-asc">Oldest first</option>
              <option value="endsAt-asc">Ending Soon</option>
            </select>
          </div>
        </div>

        <p id="listing-status" role="status">Loading listings...</p>

        <div id="listing-grid" class="row g-4"></div>

        <div class="text-center my-4">
          <button id="load-more-btn" type="button" class="btn btn-primary d-none">Load more</button>
        </div>
      </section>
    </main>
  `;

  const listingGrid = document.querySelector("#listing-grid");
  const status = document.querySelector("#listing-status");
  const loadMoreButton = document.querySelector("#load-more-btn");
  const searchForm = document.querySelector("#search-form");
  const searchInput = document.querySelector("#search-input");
  const sortSelect = document.querySelector("#sort-select");

  let currentPage = 1;
  let totalListings = 0;
  let searchTerm = "";
  let requestVersion = 0;
  let sortField = "created";
  let sortOrder = "desc";

  async function loadMoreListings() {
    loadMoreButton.disabled = true;
    loadMoreButton.textContent = "Loading...";

    try {
      const version = requestVersion;

      const { listings, isLastPage } = await getListings(currentPage, searchTerm, sortField, sortOrder);

      if (version !== requestVersion) return;

      listings.forEach((listing) => {
        const card = createListingCard(listing);
        listingGrid.append(card);
      });

      totalListings += listings.length;
      currentPage++;

      if (totalListings === 0) {
        status.textContent = isLastPage ? "No active listings found." : "No active listings on this page. Try Load more.";
      } else {
        status.textContent = "";
      }

      loadMoreButton.classList.toggle("d-none", isLastPage);
    } catch (error) {
      console.error(error);
      status.setAttribute("role", "alert");
      status.textContent = "Could not load listings. Please try again.";

      loadMoreButton.classList.remove("d-none");
    } finally {
      loadMoreButton.disabled = false;
      loadMoreButton.textContent = "Load more";
    }
  }

  loadMoreButton.addEventListener("click", loadMoreListings);

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();

    searchTerm = searchInput.value.trim();

    currentPage = 1;
    totalListings = 0;
    requestVersion++;

    listingGrid.replaceChildren();

    status.textContent = "Loading listings...";

    loadMoreButton.classList.add("d-none");

    loadMoreListings();
  });

  sortSelect.addEventListener("change", () => {
    const [field, order] = sortSelect.value.split("-");

    sortField = field;
    sortOrder = order;

    currentPage = 1;
    totalListings = 0;
    requestVersion++;

    listingGrid.replaceChildren();

    status.textContent = "Loading listings...";

    loadMoreButton.classList.add("d-none");

    loadMoreListings();
  });

  loadMoreListings();
}

function createListingCard(listing) {
  const column = document.createElement("div");
  column.className = "col-12 col-md-6 col-lg-4 col-xl-3";

  const card = document.createElement("article");
  card.className = "card h-100";

  const image = document.createElement("img");
  const imageData = listing.media?.[0];

  image.src = imageData?.url || "${import.meta.env.BASE_URL}placeholder.svg";
  image.alt = imageData?.alt || listing.title || "Auction Listing";
  image.className = "card-img-top listing-image";
  image.loading = "lazy";

  image.onerror = () => {
    image.onerror = null;
    image.src = "${import.meta.env.BASE_URL}placeholder.svg";
  };

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h3");
  title.className = "card-title h5";
  title.textContent = listing.title || "Untitled listing";

  const deadline = document.createElement("p");
  deadline.className = "text-secondary small";

  const date = new Date(listing.endsAt);
  deadline.textContent = `Ends: ${date.toLocaleDateString("en-GB")}`;

  const currentBid = document.createElement("p");
  currentBid.className = "fw-semibold";

  const bids = listing.bids || [];

  if (bids.length > 0) {
    const highestBid = Math.max(...bids.map((bid) => bid.amount));

    currentBid.textContent = `Current bid: ${highestBid} credits`;
  } else {
    currentBid.textContent = "No bids yet";
  }

  const viewButton = document.createElement("a");

  viewButton.href = `?listing=${encodeURIComponent(listing.id)}`;
  viewButton.className = "btn btn-primary";
  viewButton.textContent = "View listing";

  body.append(title, deadline, currentBid, viewButton);
  card.append(image, body);
  column.append(card);

  return column;
}
