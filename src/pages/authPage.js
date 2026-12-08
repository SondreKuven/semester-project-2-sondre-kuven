import { registerUser, loginUser } from "../api/auth.js";

export function renderAuthPage(mode) {
  const app = document.querySelector("#app");
  const isRegister = mode === "register";

  app.innerHTML = `
        <header>
            <nav>
                <a href="/">
                <img src="/campusbid-logo.svg" alt="campusbid" class="site-logo" />
                </a>
            </nav>
        </header>

        <main class="container py-5">
            <div class="card mx-auto p4" style="max-width: 480px">
                <h1 class="h3 mb-3">${isRegister ? "Create an account" : "Welcome back"}</h1>
                <p class="text-secondary">${isRegister ? "Join the student marketplace." : "Log in to continue bidding."}</p>

                <form id="auth-form">
                ${
                  isRegister
                    ? `
                <div class="mb-3">
                    <label for="username" class="form-label">Username</label>
                    <input type="text" id="username" name="username" class="form-control" autocomplete="username" required />
                </div>
                `
                    : ""
                }

                <div class="mb-3">
                    <label for="email" class="form-label">Student email</label>
                    <input type="email" id="email" name="email" class="form-control" autocomplete="email" required />
                </div>

                <div class="mb-3">
                    <label for="password" class="form-label">Password</label>
                    <input type="password" id="password" name="password" class="form-control" minlength="8" autocomplete="${
                      isRegister ? "new-password" : "current-password"
                    }" required>
                </div>

                ${
                  isRegister
                    ? `
                    <div class="mb-3">
                        <label for="confirm-password" class="form-label">Confirm password</label>
                        <input type="text" id="confirm-password" name="confirmPassword" class="form-control" autocomplete="new-password" required />
                    </div>
                `
                    : ""
                }

                    <p id="auth-message" role="status" aria-live="polite"></p>
                    <button type="submit" class="btn btn-primary w-100">
                        ${isRegister ? "Create account" : "Log in"}
                    </button>
                </form>

                <p class="mt-3 text-center">
                        ${
                          isRegister
                            ? 'Already have an account? <a href="/?page=login">Log in</a>'
                            : 'New to Campusbid? <a href="/?åage=register">Register</a>'
                        }
                </p>
            </div>
        </main>
    `;

  const form = document.querySelector("#auth-form");
  const message = document.querySelector("#auth-message");

  if (!isRegister && new URLSearchParams(location.search).has("registered")) {
    message.textContent = "Account created! You can now log in.";
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const email = formData.get("email").trim().toLowerCase();
    const password = formData.get("password");
    const submitButton = form.querySelector("button[type='submit']");

    message.textContent = "";

    if (!email.endsWith("stud.noroff.no")) {
      message.textContent = "Please use a @stud.noroff.no email.";
      return;
    }

    if (isRegister && password !== formData.get("confirmPassword")) {
      message.textContent = "Passwords do not match.";
      return;
    }

    submitButton.disabled = true;

    try {
      if (isRegister) {
        const name = formData.get("username").trim();

        if (!/^[a-zA-Z0-9_]+$/.test(name)) {
          throw new Error("Use letters, numbers or underscores.");
        }

        await registerUser({ name, email, password });
        window.location.href = "/?page=login&registered=1";
      } else {
        const user = await loginUser({ email, password });

        sessionStorage.setItem(
          "campusbid_user",
          JSON.stringify({
            name: user.name,
            email: user.email,
            accessToken: user.accessToken,
          })
        );

        window.location.href = "/";
      }
    } catch (error) {
      message.setAttribute("role", "alert");
      message.textContent = error.message;
      submitButton.disabled = false;
    }
  });
}
