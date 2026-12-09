import { getListings } from "../api/getListings.js";
import { renderHeader } from "../components/header.js";

export async function renderHomePage() {
  const app = document.querySelector("#app");

  app.innerHTML = /* HTML */ `
    ${renderHeader()}

    <main>
      <section class="container py-5">
        <h1>Find something worth bidding on.</h1>
        <p class="text-secondary">Discover unique items from other students.</p>
      </section>

      <section class="container pb-5" aria-labelledby="listing-heading">
        <h2 id="listing-heading">Explore auctions</h2>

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

  let currentPage = 1;
  let totalListings = 0;

  async function loadMoreListings() {
    loadMoreButton.disabled = true;
    loadMoreButton.textContent = "Loading...";

    try {
      const { listings, isLastPage } = await getListings(currentPage);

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

  loadMoreListings();
}

function createListingCard(listing) {
  const column = document.createElement("div");
  column.className = "col-12 col-md-6 col-lg-4 col-xl-3";

  const card = document.createElement("article");
  card.className = "card h-100";

  const image = document.createElement("img");
  const imageData = listing.media?.[0];

  image.src = imageData?.url || "/placeholder.svg";
  image.alt = imageData?.alt || listing.title || "Auction Lising";
  image.className = "card-img-top lising-image";
  image.loading = "lazy";

  image.onerror = () => {
    image.onerror = null;
    image.src = "/placeholder.svg";
  };

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h3");
  title.className = "card-title h5";
  title.textContent = listing.title || "Untitled lising";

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
