import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./style.css";

import { renderHomePage } from "./pages/homePage.js";
import { renderListingPage } from "./pages/listingPage.js";
import { renderAuthPage } from "./pages/authPage.js";
import { renderCreateListingPage } from "./pages/createListingPage.js";

const params = new URLSearchParams(window.location.search);
const page = params.get("page");
const listingId = params.get("listing");

document.addEventListener("click", (event) => {
  if (event.target.closest("#logout-btn")) {
    sessionStorage.removeItem("campusbid_user");
    window.location.href = "/";
  }
});

if (page === "login" || page === "register") {
  renderAuthPage(page);
} else if (page === "create") {
  renderCreateListingPage();
} else if (listingId) {
  renderListingPage(listingId);
} else {
  renderHomePage();
}
