import { getListings } from "../api/getListings.js";

export async function renderHomePage() {
  const app = document.querySelector("#app");

  app.innerHTML = `
    <header class=border-bottom bg-white>
        <nav class="container d-flex justify-content-between align-items-center py-3">
            <a href="/" class="navbar-brand fw-bold">
                <img src="/campusbid-logo.svg" alt="CampusBid" class="site-logo" />
            </a>
        </nav>
    </header>
            
    <main>
        <section class="container py-5">
            <h1>Find something worth bidding on.</h1>
                <p class="text-secondary"
                    Discover unique items from other students.
                </p>
        </section>

        <section class="container pb-5" aria-labelledby="listing-heading">
            <h2 id="listing-heading"> Explore auctions</h2>

            <p id="listing-status" role="status">
                Loading listings...
            </p>

            <div id="listing-grid" class="row g-4"></div>
        </section>
    </main>
    `;

  const listingGrid = document.querySelector("#listing-grid");
  const status = document.querySelector("#listing-status");

  try {
    const listings = await getListings();

    if (listings.length === 0) {
      status.textContent = "No active listing found.";
      return;
    }

    status.textContent = "";

    listings.forEach((listing) => {
      const card = createListingCard(listing);
      listingGrid.append(card);
    });
  } catch (error) {
    console.error(error);
    status.setAttribute("role", "alert");
    status.textContent = "Could not load listings. Please try again.";
  }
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
