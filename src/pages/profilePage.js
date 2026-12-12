import { getProfile } from "../api/getProfile.js";
import { getUser } from "../api/authHeaders.js";
import { renderHeader } from "../components/header.js";
import { getMyBids } from "../api/getMyBids.js";

export async function renderProfilePage() {
  const user = getUser();

  if (!user?.accessToken) {
    window.location.href = "/?page=login";
    return;
  }

  const app = document.querySelector("#app");

  app.innerHTML = /* HTML */ `
    ${renderHeader()}

    <main class="container py-5">
      <h1>My profile</h1>

      <p id="profile-status" role="status">Loading profile...</p>

      <div id="profile-content" hidden>
        <img id="profile-banner" class="w-100 rounded object-fit-cover mb-4" style="height:200px;" alt="" hidden />

        <div class="d-flex align-items-center gap-4 mb-4">
          <img
            src="${import.meta.env.BASE_URL}placeholder.svg"
            alt="Profile avatar"
            id="profile-avatar"
            class="rounded-circle object-fit-cover"
            width="100"
            height="100" />
          <div>
            <h2 id="profile-name" class="h3"></h2>
            <p id="profile-email" class="text-secondary mb-0"></p>
          </div>
        </div>

        <div class="d-flex flex-column flex-sm-row gap-2 mb-4">
          <a href="?page=my-listings" class="btn btn-primary">View my listings</a>
          <a href="?page=edit-profile" class="btn btn-outline-primary">Edit profile</a>
        </div>

        <section class="mb-4">
          <h2 class="h5">About me</h2>
          <p id="profile-bio"></p>
        </section>

        <section class="mb-4">
          <h2 class="h5">My auction acitvity</h2>
          <div class="row g-3">
            <div class="col-md-6">
              <div class="card p-3">
                <h3 class="h6">Available credits</h3>
                <p id="profile-credits" class="fs-3 fw-bold mb-0"></p>
              </div>
            </div>

            <div class="col-md-6">
              <div class="card p-3">
                <h3 class="h6">Created listings</h3>
                <p id="profile-listings" class="fs-3 fw-bold mb-0"></p>
              </div>
            </div>
          </div>
        </section>

        <section class="mt-5" aria-labelledby="my-bids-heading">
          <h2 id="my-bids-heading" class="h4">My bids</h2>
          <p class="text-secondary">Auctions you've participated in.</p>
          <p id="my-bids-status">Loading bids...</p>
          <div id="my-bids-list" class="row g-3"></div>
        </section>
      </div>
    </main>
  `;

  const status = document.querySelector("#profile-status");

  try {
    const profile = await getProfile(user.name);

    document.querySelector("#profile-name").textContent = profile.name;
    document.querySelector("#profile-email").textContent = profile.email;
    document.querySelector("#profile-bio").textContent = profile.bio || "No bio added yet.";
    document.querySelector("#profile-credits").textContent = `${profile.credits} credits`;
    document.querySelector("#profile-listings").textContent = profile._count?.listings ?? 0;

    const avatar = document.querySelector("#profile-avatar");
    avatar.src = profile.avatar?.url || `${import.meta.env.BASE_URL}placeholder.svg`;
    avatar.alt = profile.avatar?.alt || `Avatar of ${profile.name}`;

    avatar.onerror = () => {
      avatar.onerror = null;
      avatar.src = `${import.meta.env.BASE_URL}placeholder.svg`;
    };

    const banner = document.querySelector("#profile-banner");

    if (profile.banner?.url) {
      banner.src = profile.banner.url || "";
      banner.alt = profile.banner.alt || "";
      banner.hidden = false;

      banner.onerror = () => {
        banner.hidden = true;
      };
    }

    document.querySelector("#profile-content").hidden = false;
    status.remove();
  } catch (error) {
    console.error(error);
    status.setAttribute("role", "alert");
    status.textContent = "Could not load your profile.";
  }

  const bidsStatus = document.querySelector("#my-bids-status");
  const bidsList = document.querySelector("#my-bids-list");

  try {
    const bids = await getMyBids();

    if (bids.length === 0) {
      bidsStatus.textContent = "You haven't place any bids yet.";
      return;
    }

    const uniquieBids = new Map();

    bids.forEach((bid) => {
      const listing = bid.listing;

      if (!listing?.id) return;

      const existing = uniquieBids.get(listing.id);

      if (!existing || bid.amount > existing.amount) {
        uniquieBids.set(listing.id, bid);
      }
    });

    bidsStatus.textContent = "";

    if (uniquieBids.size === 0) {
      bidsStatus.textContent = "No linked auction listing are available.";
    }

    uniquieBids.forEach((bid) => {
      const listing = bid.listing;

      const column = document.createElement("div");
      column.className = "col-12 col-md-6 col-lg-4";

      const card = document.createElement("div");
      card.className = "card p-3 h-100";

      const title = document.createElement("h3");
      title.className = "h5";
      title.textContent = listing.title || "Untitled listing";

      const image = document.createElement("img");
      const imageData = listing.media?.[0];

      image.src = imageData?.url || `${import.meta.env.BASE_URL}placeholder.svg`;
      image.alt = imageData?.alt || listing.title || "Auction listing";
      image.className = "listing-image rounded mb-3";
      image.loading = "lazy";

      image.onerror = () => {
        image.onerror = null;
        image.src = `${import.meta.env.BASE_URL}placeholder.svg`;
      };

      const amount = document.createElement("p");
      amount.textContent = `Your highest bid: ${bid.amount} credits`;

      const auctionStatus = document.createElement("p");
      auctionStatus.className = "text-secondary small";
      auctionStatus.textContent = new Date(listing.endsAt) > new Date() ? "Active auction" : "Auction ended";

      const link = document.createElement("a");
      link.href = `/?listing=${encodeURIComponent(listing.id)}`;
      link.className = "btn btn-outline-primary";
      link.textContent = "View auction";

      card.append(image, title, amount, auctionStatus, link);
      column.append(card);
      bidsList.append(column);
    });
  } catch (error) {
    console.error(error);
    bidsStatus.setAttribute("role", "alert");
    bidsStatus.textContent = "Could not load your bids.";
  }
}
