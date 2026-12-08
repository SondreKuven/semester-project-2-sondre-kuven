import { createListing } from "../api/createListing.js";
import { renderHeader } from "../components/header.js";

export function renderCreateListingPage() {
  const user = JSON.parse(sessionStorage.getItem("campusbid_user") || null);

  if (!user?.accessToken) {
    window.location.href = "/?page=login";
    return;
  }

  const app = document.querySelector("#app");

  app.innerHTML = /* HTML */ `
    ${renderHeader()}

    <main class="container py-5">
      <h1>Create a listing</h1>
      <p class="text-secondary">Add the details of the item you want to auction.</p>
      <form id="create-listing-form" class="card p-4 mx-auto listing-form">
        <div class="mb-3">
          <label for="title" class="form-label">Title</label>
          <input type="text" id="title" name="title" class="form-control" required />
        </div>

        <div class="mb-3">
          <label for="description" class="form-label">Description</label>
          <textarea id="description" name="description" class="form-control" rows="4" required></textarea>
        </div>

        <div class="mb-3">
          <label for="deadline" class="form-label">Auction deadline</label>
          <input type="datetime-local" id="deadline" name="deadline" class="form-control" required />
        </div>

        <div class="mb-3">
          <label for="category" class="form-label">Category (optional)</label>
          <input type="text" id="category" name="category" class="form-control" placeholder="e.g. Electronics" />
        </div>

        <div id="image-fields" class="d-grid gap-3 mb-3">
          <fieldset class="iamge-row border rounded p-3">
            <legend class="fs-6">Image 1</legend>

            <label class="form-label">
              Image URL
              <input type="url" class="form-control image-url" placeholder="https://example.com/item.jpg" required />
            </label>

            <label class="form-label">
              Image description
              <input type="text" class="form-control image-alt" placeholder="Describe the image" required />
            </label>
          </fieldset>
        </div>
        <button type="button" id="add-image" class="btn btn-ouline-secondary mb-4">+ Add another image</button>

        <p id="form-message" role="status" aria-live="polite"></p>

        <div class="d-flex justyfi-content-end gap-2">
          <a href="/" class="btn btn-outline secondary">Cancel</a>
          <button type="submit" class="btn btn-primary">Create listing</button>
        </div>
      </form>
    </main>
  `;

  const form = document.querySelector("#create-listing-form");
  const message = document.querySelector("#form-message");
  const imageFields = document.querySelector("#image-fields");

  document.querySelector("#add-image").addEventListener("click", () => {
    const newRow = imageFields.firstElementChild.cloneNode(true);

    newRow.querySelectorAll("input").forEach((input) => {
      input.value = "";
    });

    newRow.querySelector("legend").textContent = `Image ${imageFields.children.lenght + 1}`;

    imageFields.append(newRow);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const deadline = new Date(formData.get("deadline"));
    const submitButton = form.querySelector('[type="submit"]');

    message.textContent = "";
    message.setAttribute("role", "status");

    if (Number.isNaN(deadline.getTime()) || deadline <= new Date()) {
      message.textContent = "Choose a deadline in the future.";
      return;
    }

    const media = [...document.querySelectorAll(".image-row")].map((row) => ({
      url: row.querySelector(".image-url").value.trim(),
      alt: row.querySelector(".image-alt").value.trim(),
    }));

    const category = formData.get("category").trim();

    const listingData = {
      title: formData.get("title").trim(),
      description: formData.get("description").trim(),
      endsAt: deadline.toISOString(),
      tags: category ? [category] : [],
      media,
    };

    submitButton.disabled = true;
    message.textContent = "Create listing...";

    try {
      const newListing = await createListing(listingData);

      window.location.href = `/?listing=${encodeURIComponent(newListing.id)}`;
    } catch (error) {
      console.error(error);
      message.setAttribute("role", "alert");
      message.textContent = error.message;
    } finally {
      submitButton.disabled = false;
    }
  });
}
