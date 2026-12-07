import { getListing } from "../api/getListing.js";

export async function renderListingPage(id) {
  const app = document.querySelector("#app");

  app.innerHTML = `
         <header class="border-bottom bg-white>
            <nav class="container d-flex justify-content-between align-items-center py-3">
                <a href="/" class="navbar-brand fw-bold">
                    <img src="/campusbid-logo.svg" alt="CampusBid" class="site-logo" />
                </a>
            </nav>
        </header>
        
        <main class="container py-5">
            <a href="./" class="d-inline-block mb-4">
                &larr; Back to auctions
            </a>
            
            <p id="listing-status" role="status">
                Loading listing...
            </p>
            
            <div id="listing-details" hidden>
                <div class="row g-4">
                
                    <section class="col-lg-7" aria-label="Listing images">
                        <img id="listing-image" class="listing-detail-image rounded" alt="" />
                        <div id="image-thumbnails" class="d-flex flex-wrap gap-2 mt-3"></div>
                    </section>
                    
                    <section class="col-lg-5">
                        <div class="card">
                            <div class="card-body p-4">
                                <p id="auction-status"></p>
                                <h1 id="listing-title" class="h3"></h1>
                                <p id="listing-seller" class="text-secondary"></p>
                                
                                <hr />
                                
                                <h2 class="h6">Current highest bid</h2>
                                <p id="highest-bid" class="fs-3 fw-bold"></p>
                                <p id="listing-deadline"></p>
                                
                                <hr />
                                
                                <p id="bid-message" class="text-secondary"></p>
                            </div>
                        </div>
                    </section>
                </div>
                
                <section class="mt-5">
                    <h2 class="h4">Description</h2>
                    <p id="listing-description"></p>
                </section>
                
                <section class="mt-5">
                    <h2 class="h4">Bid history</h2>
                    <ul id="bid-history" class="list-group"></ul>
                </section>
            </div>
        </main>
    `;

  const status = document.querySelector("#listing-status");

  try {
    const listing = await getListing(id);
    const bids = listing.bids || [];
    const isActive = new Date(listing.endsAt) > new Date();

    document.querySelector("#listing-title").textContent = listing.title || "Untitled listing";
    document.querySelector("#listing-seller").textContent = `Listed by ${listing.seller?.name || "Unknown seller"}`;
    document.querySelector("#listing-description").textContent = listing.description || "No description provided.";
    document.querySelector("#auction-status").textContent = isActive ? "Active auction" : "Auction ended";
    document.querySelector("#listing-deadline").textContent = `Ends: ${new Date(listing.endsAt).toLocaleDateString("en-GB")}`;

    const highestBid = document.querySelector("#highest-bid");

    highestBid.textContent = bids.length ? `${Math.max(...bids.map((bid) => bid.amount))} credits` : "No bids yet";

    const mainImage = document.querySelector("#listing-image");
    const thumbnails = document.querySelector("#image-thumbnails");

    const media = listing.media?.filter((image) => image.url) || [];

    const images = media.length ? media : [{ url: "/placeholder.svg", alt: "No image available" }];

    function showImage(image) {
      mainImage.src = image.url;
      mainImage.alt = image.alt || `Image of ${listing.title}`;
    }

    mainImage.onerror = () => {
      mainImage.onerror = null;
      mainImage.src = "/placeholder.svg";
    };

    showImage(images[0]);

    if (images.length > 1) {
      images.forEach((image, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "border rounded p-0 bg-white";
        button.setAttribute("aria-label", `Show image ${index + 1}`);

        const thumbnail = document.createElement("img");
        thumbnail.src = image.url;
        thumbnail.alt = "";
        thumbnail.className = "listing-thumbnail";
        thumbnail.onerror = () => {
          thumbnail.onerror = null;
          thumbnail.src = "/placeholder.svg";
        };

        button.append(thumbnail);
        button.addEventListener("click", () => showImage(image));
        thumbnails.append(button);
      });
    }

    const bidHistory = document.querySelector("#bid-history");

    if (bids.length === 0) {
      const item = document.createElement("li");
      item.className = "list-group-item";
      item.textContent = "No bids have been placed yet.";
      bidHistory.append(item);
    } else {
      const sortedBids = [...bids].sort((a, b) => b.amount - a.amount);

      sortedBids.forEach((bid) => {
        const item = document.createElement("li");
        item.className = "list-group-item";

        const bidder = bid.bidder?.name || "Unknown bidder";
        const date = new Date(bid.created).toLocaleDateString("en-GB");

        item.textContent = `${bidder}: ${bid.amount} credits - ${date}`;
        bidHistory.append(item);
      });
    }

    document.querySelector("#bid-message").textContent = isActive
      ? "Bidding will be available after login is implemented."
      : "This auction has ended.";

    document.querySelector("#listing-details").hidden = false;
    status.remove();
  } catch (error) {
    console.error(error);

    if (status) {
      status.setAttribute("role", "alert");
      status.textContent = "Could not load this listing.";
    }
  }
}
