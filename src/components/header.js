export function renderHeader() {
  const loggedIn = Boolean(sessionStorage.getItem("campusbid_user"));

  return `
        <header class="bg-white border-bottom">
            <nav class="container d-flex justify-content-between align-items-center py-3">
                <a href="/">
                    <img src="/campusbid-logo.svg" alt="CampusBid" class="site-logo" />
                </a>
                
                <div class="d-flex align-items-center gap-3>
                    <a href="/">Browse</a>
                    
                    ${
                      loggedIn
                        ? '<button id="logout-btn" class="btn btn-outline-secondary">Log out</button>'
                        : `
                            <a href="/?page=login">Log in</a>
                            <a href="/?page=register" class="btn btn-primary">Register</a>
                        `
                    }
                </div>
            </nav>
        </header>
    `;
}
