import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./style.css";

import { renderHomePage } from "./pages/homePage.js";
import { renderListingPage } from "./pages/listingPage.js";

const params = new URLSearchParams(window.location.search);
const listingId = params.get("listing");

if (listingId) {
  renderListingPage(listingId);
} else {
  renderHomePage();
}
