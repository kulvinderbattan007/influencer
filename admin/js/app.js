const list = document.querySelector("#influencer-list");
const message = document.querySelector("#message");

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Request failed");
  return result;
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}

async function loadInfluencers() {
  message.textContent = "";
  try {
    const result = await api("https://crisp-rosybrown-jaguar-49.hostingersite.com/api/influencers");
    const items = result.data || [];
    document.querySelector("#total").textContent = items.length;
    document.querySelector("#pending").textContent = items.filter(x => x.status === "pending").length;
    document.querySelector("#approved").textContent = items.filter(x => x.status === "approved").length;

    if (!items.length) {
      list.innerHTML = '<tr><td colspan="5">No applications submitted yet.</td></tr>';
      return;
    }

    list.innerHTML = items.map((item) => `
      <tr>
        <td><div class="profile">
          ${item.imageUrl ? `<img src="${escapeHtml(item.imageUrl)}" alt="">` : ""}
          <div><strong>${escapeHtml(item.name)}</strong><br><a href="${escapeHtml(item.instagramUrl)}" target="_blank" rel="noopener">Instagram</a></div>
        </div></td>
        <td>${escapeHtml(item.email)}</td>
        <td><span class="status ${escapeHtml(item.status)}">${escapeHtml(item.status)}</span></td>
        <td>${item.displayOnStorefront ? "Visible" : "Hidden"}</td>
        <td><div class="actions">
          ${item.status !== "approved" ? `<button class="success" data-action="approve" data-id="${item.id}">Approve</button>` : ""}
          ${item.status !== "rejected" ? `<button class="danger" data-action="reject" data-id="${item.id}">Reject</button>` : ""}
          ${item.status === "approved" ? `<button class="secondary" data-action="toggle" data-id="${item.id}" data-visible="${item.displayOnStorefront ? "1" : "0"}">${item.displayOnStorefront ? "Hide" : "Publish"}</button>` : ""}
          <button class="secondary" data-action="delete" data-id="${item.id}">Delete</button>
        </div></td>
      </tr>
    `).join("");
  } catch (error) {
    message.textContent = error.message;
    list.innerHTML = '<tr><td colspan="5">Could not load applications.</td></tr>';
  }
}

list.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id, visible } = button.dataset;
  if (action === "delete" && !confirm("Delete this influencer application?")) return;
  button.disabled = true;

  try {
    if (action === "approve" || action === "reject") {
      await api(`/api/influencers/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: action === "approve" ? "approved" : "rejected" })
      });
    } else if (action === "toggle") {
      await api(`/api/influencers/${id}/display`, {
        method: "PATCH",
        body: JSON.stringify({ displayOnStorefront: visible !== "1" })
      });
    } else if (action === "delete") {
      await api(`/api/influencers/${id}`, { method: "DELETE" });
    }
    message.textContent = "Application updated.";
    await loadInfluencers();
  } catch (error) {
    message.textContent = error.message;
    button.disabled = false;
  }
});

document.querySelector("#refresh").addEventListener("click", loadInfluencers);
loadInfluencers();
