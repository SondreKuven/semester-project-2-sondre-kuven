export function renderHeader() {
  const loggedIn = Boolean(sessionStorage.getItem("campusbid_user"));

  return /* HTML */ `
    <header class="site-header">
      <nav class="navbar navbar-expand-lg py-3" aria-label="Main navigation">
        <div class="container">
          <a href="./" class="navbar-brand p-0">
            <img src="${import.meta.env.BASE_URL}campusbid-logo.svg" alt="CampusBid" class="site-logo" />
          </a>

          <button
            type="button"
            class="navbar-toggler"
            data-bs-toggle="collapse"
            data-bs-target="#campusbid-navigation"
            aria-controls="campusbid-navigation"
            aria-expanded="false"
            aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
          </button>

          <div class="collapse navbar-collapse" id="campusbid-navigation">
            <div class="navbar-nav ms-auto align-items-lg-center gap-lg-3">
              <a href="./" class="nav-link">Explore</a>

              ${loggedIn
                ? /* HTML */ `
                    <a href="?page=my-listings" class="nav-link">My listings</a>
                    <a href="?page=profile" class="nav-link">Profile</a>
                    <a href="?page=create" class="btn btn-primary">Create Listing</a>

                    <button id="logout-btn" type="button" class="btn btn-outline-secondary">Log out</button>
                  `
                : /* HTML */ `
                    <a href="?page=login" class="btn btn-outline-primary">Log in</a>
                    <a href="?page=register" class="btn btn-primary">Register</a>
                  `}
            </div>
          </div>
        </div>
      </nav>
    </header>
  `;
}
