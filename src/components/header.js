export function renderHeader() {
  const loggedIn = Boolean(sessionStorage.getItem("campusbid_user"));

  return /* HTML */ `
    <header class="bg-white border-bottom">
      <nav class="container d-flex justify-content-between align-items-center py-3">
        <a href="/">
          <img src="/campusbid-logo.svg" alt="CampusBid" class="site-logo" />
        </a>

        <div class="d-flex align-items-center gap-3">
          <a href="/">Browse</a>

          ${loggedIn
            ? /* HTML */ `
                <a href="/?page=create" class="btn btn-primary">Create Listing</a>
                <a href="/?page=my-listings" class="btn btn-outline-primary">My listings</a>
                <a href="/?page=profile">Profile</a>
                <button id="logout-btn" class="btn btn-outline-secondary">Log out</button>
              `
            : /* HTML */ `
                <a href="/?page=login">Log in</a>
                <a href="/?page=register" class="btn btn-primary">Register</a>
              `}
        </div>
      </nav>
    </header>
  `;
}
