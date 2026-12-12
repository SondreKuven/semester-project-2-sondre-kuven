import { createListing } from "../api/createListing.js";
import { renderHeader } from "../components/header.js";
import { getListing } from "../api/getListing.js";
import { updateListing } from "../api/updateListing.js";
import { getUser } from "../api/authHeaders.js";

export async function renderCreateListingPage(id = null) {
  const isEditing = Boolean(id);

  const cancelUrl = isEditing ? `${import.meta.env.BASE_URL}?listing=${encodeURIComponent(id)}` : import.meta.env.BASE_URL;

  const user = getUser();

  if (!user?.accessToken) {
    window.location.href = "?page=login";
    return;
  }

  const app = document.querySelector("#app");

  app.innerHTML = /* HTML */ `
    ${renderHeader()}

    <main class="container py-5">
      <h1>${isEditing ? "Edit listing" : "Create a listing"}</h1>
      <p class="text-secondary">${isEditing ? "Update the details of your auction listing." : "Add the details of the item you want to auction."}</p>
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
          <fieldset class="image-row border rounded p-3">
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
        <button type="button" id="add-image" class="btn btn-outline-secondary mb-4">+ Add another image</button>

        <p id="form-message" role="status" aria-live="polite"></p>

        <div class="d-flex justify-content-end gap-2">
          <a href="${cancelUrl}" class="btn btn-outline-secondary">Cancel</a>
          <button type="submit" class="btn btn-primary">${isEditing ? "Save changes" : "Create listing"}</button>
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

    newRow.querySelector("legend").textContent = `Image ${imageFields.children.length + 1}`;

    imageFields.append(newRow);
  });

  if (isEditing) {
    form.classList.add("d-none");

    try {
      const listing = await getListing(id);

      if (listing.seller?.name !== user.name) {
        throw new Error("You can only edit your own listings.");
      }

      form.querySelector("#title").value = listing.title || "";
      form.querySelector("#description").value = listing.description || "";
      form.querySelector("#category").value = listing.tags?.join(", ") || "";

      const template = imageFields.firstElementChild.cloneNode(true);

      imageFields.replaceChildren();

      const images = listing.media?.length ? listing.media : [{ url: "", alt: "" }];

      images.forEach((image, index) => {
        const row = template.cloneNode(true);

        row.querySelector("legend").textContent = `Image ${index + 1}`;
        row.querySelector(".image-url").value = image.url || "";
        row.querySelector(".image-alt").value = image.alt || "";

        imageFields.append(row);
      });

      const deadlineGroup = form.querySelector("#deadline").closest(".mb-3");
      const deadlineText = document.createElement("p");

      deadlineText.textContent = `Auction deadline: ${new Date(listing.endsAt).toLocaleString("en-GB")} (cannot be changed).`;

      deadlineGroup.replaceChildren(deadlineText);

      form.classList.remove("d-none");
    } catch (error) {
      console.error(error);
      app.querySelector("main").textContent = error.message;
      return;
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const submitButton = form.querySelector('[type="submit"]');

    const category = formData.get("category").trim();

    const media = [...document.querySelectorAll(".image-row")].map((row) => ({
      url: row.querySelector(".image-url").value.trim(),
      alt: row.querySelector(".image-alt").value.trim(),
    }));

    const listingData = {
      title: formData.get("title").trim(),
      description: formData.get("description").trim(),
      tags: category
        ? category
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [],
      media,
    };

    message.textContent = "";
    message.setAttribute("role", "status");

    if (!isEditing) {
      const deadline = new Date(formData.get("deadline"));

      if (Number.isNaN(deadline.getTime()) || deadline <= new Date()) {
        message.textContent = "Choose a deadline in the future.";
        return;
      }

      listingData.endsAt = deadline.toISOString();
    }

    submitButton.disabled = true;

    try {
      const savedListing = isEditing ? await updateListing(id, listingData) : await createListing(listingData);

      const listingId = isEditing ? id : savedListing.id;

      window.location.href = `?listing=${encodeURIComponent(listingId)}`;
    } catch (error) {
      console.error(error);
      message.setAttribute("role", "alert");
      message.textContent = error.message;
    } finally {
      submitButton.disabled = false;
    }
  });
}
