import { getListing } from "../api/getListing.js";
import { renderHeader } from "../components/header.js";
import { deleteListing } from "../api/deleteListing.js";
import { placeBid } from "../api/placeBid.js";
import { getUser } from "../api/authHeaders.js";

export async function renderListingPage(id) {
  const app = document.querySelector("#app");

  app.innerHTML = /* HTML */ `
    ${renderHeader()}

    <main class="container py-5">
      <a href="./" class="d-inline-block mb-4">&larr; Back to auctions</a>

      <p id="listing-status" role="status">Loading listing...</p>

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

                <div id="bid-actions"></div>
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

    const images = media.length ? media : [{ url: "${import.meta.env.BASE_URL}placeholder.svg", alt: "No image available" }];

    function showImage(image) {
      mainImage.src = image.url;
      mainImage.alt = image.alt || `Image of ${listing.title}`;
    }

    mainImage.onerror = () => {
      mainImage.onerror = null;
      mainImage.src = "${import.meta.env.BASE_URL}placeholder.svg";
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
          thumbnail.src = "${import.meta.env.BASE_URL}placeholder.svg";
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

    const user = getUser();

    const bidActions = document.querySelector("#bid-actions");

    if (user?.name === listing.seller?.name) {
      const editLink = document.createElement("a");

      editLink.href = `/?page=edit&listing=${encodeURIComponent(id)}`;
      editLink.className = "btn btn-primary";
      editLink.textContent = "Edit listing";

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn btn-outline-danger ms-2";
      deleteButton.textContent = "Delete listing";

      deleteButton.addEventListener("click", async () => {
        const confirmed = window.confirm("Are you sure you want to delete this listing?");

        if (!confirmed) return;

        deleteButton.disabled = true;

        try {
          await deleteListing(id);
          window.location.href = "/?page=my-listings";
        } catch (error) {
          console.error(error);
          alert(error.message);
          deleteButton.disabled = false;
        }
      });

      bidActions.replaceChildren(editLink, deleteButton);
    } else if (!isActive) {
      bidActions.textContent = "This auction has ended.";
    } else if (!user?.accessToken) {
      const loginLink = document.createElement("a");

      loginLink.href = "/?page=login";
      loginLink.textContent = "Log in to place a bid";
      loginLink.className = "btn btn-primary";

      bidActions.append(loginLink);
    } else {
      const highestAmount = bids.length ? Math.max(...bids.map((bid) => bid.amount)) : 0;

      const minimumBid = highestAmount + 1;

      bidActions.innerHTML = /* HTML */ `
        <form id="bid-form">
          <label for="bid-amount" class="form-label">Your bid</label>

          <input type="number" id="bid-amount" class="form-control mb-3" min="${minimumBid}" step="1" required />

          <button type="submit" class="btn btn-primary">Place bid</button>

          <p id="bid-feedback" role="status" aria-live="polite" class="mt-3"></p>
        </form>
      `;

      const bidForm = document.querySelector("#bid-form");
      const bidInput = document.querySelector("#bid-amount");
      const feedback = document.querySelector("#bid-feedback");
      const submitButton = bidForm.querySelector("button");

      bidForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const amount = Number(bidInput.value);

        if (!Number.isInteger(amount) || amount < minimumBid) {
          feedback.textContent = `Your bid must be at least ${minimumBid} credits.`;
          return;
        }

        submitButton.disabled = true;
        feedback.textContent = "Placing your bid...";

        try {
          await placeBid(id, amount);
          window.location.reload();
        } catch (error) {
          console.error(error);
          feedback.setAttribute("role", "alert");
          feedback.textContent = error.message;
          submitButton.disabled = false;
        }
      });
    }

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
