import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./style.css";

import { getListings } from "./api/getListings";

async function init() {
  try {
    const listings = await getListings();

    console.log("Auction listings:", listings);
  } catch (error) {
    console.error("something went wrong", error);
  }
}

init();

const app = document.querySelector("#app");

app.innerHTML = `
  <header class=border-bottom bg-white>
    <nav class="container d-flex justify-content-between align-items-center py-3">
      <a href="/" class="navbar-brand fw-bold">
        CampusBid
      </a>
      
      <div class="d-flex gap-3 align-items-center">
        <a href="/" class="text-decoration-none"> Browse</a>
        <a href="/login" class="btn btn-outline-primary">Log in</a>
        <a href="/register" class"btn btn-primary"> Register</a>
      </div>
    </nav>
  </header>
  
  <main class="container py-5">
    <h1>Find something worth bidding on.</h1>
    
    <p class="text-secondary"
      Discover unique items from other students.
    </p>
    
    <button class="btn-primary">
      Explore auctions
    </button>
  </main>
`;

        