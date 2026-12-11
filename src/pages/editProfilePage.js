import { getProfile } from "../api/getProfile.js";
import { updateProfile } from "../api/updateProfile.js";
import { getUser } from "../api/authHeaders.js";
import { renderHeader } from "../components/header.js";

export async function renderEditProfilePage() {
  const user = getUser();

  if (!user?.accessToken) {
    window.location.href = "/?page=login";
    return;
  }

  const app = document.querySelector("#app");

  app.innerHTML = /* HTML */ `
    ${renderHeader()}

    <main class="container py-5">
      <h1>Edit profile</h1>
      <p class="text-secondary">Update your profile information</p>
      <p id="profile-status">Loading profile...</p>
      <form id="edit-profile-form" class="card p-4 mx-auto listing-form" hidden>
        <div class="mb-3">
          <label for="bio" class="form-label">Bio</label>
          <textarea id="bio" class="form-control" rows="4"></textarea>
        </div>

        <div class="mb-3">
          <label for="avatar-url" class="form-label">Avatar URL</label>
          <input type="url" id="avatar-url" class="form-control" />
        </div>

        <div class="mb-3">
          <label for="avatar-alt" class="form-label">Avatar description</label>
          <input type="text" id="avatar-alt" class="form-control" />
        </div>

        <div class="mb-3">
          <label for="banner-url" class="form-label">Banner URL</label>
          <input type="url" id="banner-url" class="form-control" />
        </div>

        <div class="mb-3">
          <label for="banner-alt" class="form-label">Banner description</label>
          <input type="text" id="banner-alt" class="form-control" />
        </div>

        <p id="form-message" role="status" aria-live="polite"></p>

        <div class="d-flex justify-content-end gap-2">
          <a href="/?page=profile" class="btn btn-outline-secondary">Cancel</a>
          <button type="submit" class="btn btn-primary">Save changes</button>
        </div>
      </form>
    </main>
  `;

  const form = document.querySelector("#edit-profile-form");
  const status = document.querySelector("#profile-status");
  const message = document.querySelector("#form-message");

  try {
    const profile = await getProfile(user.name);

    form.querySelector("#bio").value = profile.bio || "";
    form.querySelector("#avatar-url").value = profile.avatar?.url || "";
    form.querySelector("#avatar-alt").value = profile.avatar?.alt || "";
    form.querySelector("#banner-url").value = profile.banner?.url || "";
    form.querySelector("#banner-alt").value = profile.banner?.alt || "";

    form.hidden = false;
    status.remove();
  } catch (error) {
    console.error(error);
    status.textContent = error.message;
    status.setAttribute("role", "alert");
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const profileData = {
      bio: form.querySelector("#bio").value.trim(),
    };

    const avatarUrl = form.querySelector("#avatar-url").value.trim();
    const bannerUrl = form.querySelector("#banner-url").value.trim();

    if (avatarUrl) {
      profileData.avatar = {
        url: avatarUrl,
        alt: form.querySelector("#avatar-alt").value.trim(),
      };
    }

    if (bannerUrl) {
      profileData.banner = {
        url: bannerUrl,
        alt: form.querySelector("#banner-alt").value.trim(),
      };
    }

    const submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    message.textContent = "Saving changes...";

    try {
      await updateProfile(user.name, profileData);
      window.location.href = "/?page=profile";
    } catch (error) {
      console.error(error);
      message.setAttribute("role", "alert");
      message.textContent = error.message;
      submitButton.disabled = false;
    }
  });
}
