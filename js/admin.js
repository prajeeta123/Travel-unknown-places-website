// Admin Dashboard Functionality

let adminUser = null;
let categoryChartInstance = null;
let ratingsChartInstance = null;

document.addEventListener("DOMContentLoaded", () => {
  initAdminDashboard();
});

async function initAdminDashboard() {
  // 1. Auth check
  adminUser = db.getCurrentUser();
  if (!adminUser || !adminUser.isAdmin) {
    showNotification("Unauthorized access. Redirecting to home...", "error");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 1000);
    return;
  }

  // 2. Tab switching
  initTabSwitcher();

  // 3. Load active panel data (Stats default)
  await loadStatsPanel();
  
  // 4. Modal event listeners
  initDestModal();
}

// --- TAB SWITCHER LOGIC ---
function initTabSwitcher() {
  const tabs = document.querySelectorAll(".adm-tab");
  const panels = document.querySelectorAll(".adm-panel");

  tabs.forEach(tab => {
    tab.addEventListener("click", async () => {
      const targetPanelId = tab.getAttribute("data-tab");
      const targetPanel = document.getElementById(targetPanelId.replace("tab-", "panel-"));

      if (!targetPanel) return;

      // Reset tabs
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      // Reset panels
      panels.forEach(p => {
        p.classList.remove("active");
        p.style.display = "none";
      });
      targetPanel.classList.add("active");
      targetPanel.style.display = "flex";

      // Load panel data dynamically
      if (targetPanelId === "tab-stats") {
        await loadStatsPanel();
      } else if (targetPanelId === "tab-dests") {
        await loadDestsPanel();
      } else if (targetPanelId === "tab-reviews") {
        await loadReviewsPanel();
      } else if (targetPanelId === "tab-users") {
        await loadUsersPanel();
      }
    });
  });
}

// --- PANEL 1: STATISTICS & CHART.JS ---
async function loadStatsPanel() {
  try {
    const stats = await mockApi.getAdminStats();

    // Populate counts
    document.getElementById("stats-total-dests").innerText = stats.destinationsCount;
    document.getElementById("stats-total-reviews").innerText = stats.reviewsCount;
    document.getElementById("stats-total-users").innerText = stats.usersCount;
    document.getElementById("stats-avg-rating").innerText = stats.avgRating;

    // Destroy old charts to prevent duplicate canvases overlapping
    if (categoryChartInstance) categoryChartInstance.destroy();
    if (ratingsChartInstance) ratingsChartInstance.destroy();

    // 1. Category Chart
    const catCanvas = document.getElementById("category-chart");
    if (catCanvas) {
      const catLabels = Object.keys(stats.categoryDistribution);
      const catData = Object.values(stats.categoryDistribution);

      categoryChartInstance = new Chart(catCanvas, {
        type: 'bar',
        data: {
          labels: catLabels,
          datasets: [{
            label: 'Places Count',
            data: catData,
            backgroundColor: 'rgba(20, 184, 166, 0.6)',
            borderColor: 'rgba(20, 184, 166, 1)',
            borderWidth: 1,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true, ticks: { stepSize: 1 } }
          }
        }
      });
    }

    // 2. Ratings Chart
    const ratingsCanvas = document.getElementById("ratings-chart");
    if (ratingsCanvas) {
      ratingsChartInstance = new Chart(ratingsCanvas, {
        type: 'doughnut',
        data: {
          labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
          datasets: [{
            data: stats.ratingDistribution,
            backgroundColor: [
              '#f43f5e', // 1 star red
              '#fb923c', // 2 star orange
              '#fbbf24', // 3 star yellow
              '#60a5fa', // 4 star blue
              '#10b981'  // 5 star green
            ],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false
        }
      });
    }

  } catch (err) {
    console.error(err);
    showNotification("Failed to load statistics.", "error");
  }
}

// --- PANEL 2: DESTINATIONS TABLE ---
async function loadDestsPanel() {
  const tbody = document.getElementById("admin-dests-tbody");
  if (!tbody) return;

  tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="padding:2rem;"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>`;

  try {
    const dests = await mockApi.getDestinations();
    tbody.innerHTML = "";

    dests.forEach(dest => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td style="font-weight:600;">${dest.name}</td>
        <td>${dest.category}</td>
        <td>${dest.country}</td>
        <td><i class="fas fa-star" style="color:var(--star-color);"></i> ${dest.rating}</td>
        <td>
          <div class="action-buttons-flex">
            <button class="btn btn-secondary btn-sm edit-dest-row" data-id="${dest.id}"><i class="fas fa-edit"></i> Edit</button>
            <button class="btn btn-secondary btn-sm delete-dest-row" style="color:var(--accent);" data-id="${dest.id}"><i class="fas fa-trash-can"></i> Delete</button>
          </div>
        </td>
      `;

      // Edit row
      tr.querySelector(".edit-dest-row").addEventListener("click", () => openEditDestModal(dest));

      // Delete row
      tr.querySelector(".delete-dest-row").addEventListener("click", async () => {
        if (confirm(`Are you sure you want to delete ${dest.name}? This will permanently remove its reviews and favorites logs.`)) {
          await mockApi.deleteDestination(dest.id);
          showNotification(`Removed ${dest.name} from records.`, "success");
          loadDestsPanel();
        }
      });

      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
    tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="color:var(--accent);">Error loading destinations data.</td></tr>`;
  }
}

// --- PANEL 3: REVIEWS MODERATION TABLE ---
async function loadReviewsPanel() {
  const tbody = document.getElementById("admin-reviews-tbody");
  if (!tbody) return;

  tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="padding:2rem;"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>`;

  try {
    const reviews = db.getReviews();
    const dests = db.getDestinations();
    const users = db.getUsers();
    
    tbody.innerHTML = "";

    if (reviews.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="padding:2rem; color:var(--text-muted);">No reviews written yet.</td></tr>`;
      return;
    }

    reviews.forEach(r => {
      const u = users.find(user => user.id === r.userId);
      const d = dests.find(dest => dest.id === r.destinationId);

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td style="font-weight:600;">${u ? u.username : 'Anonymous'}</td>
        <td>${d ? d.name : 'Unknown Destination'}</td>
        <td><i class="fas fa-star" style="color:var(--star-color);"></i> ${r.rating}</td>
        <td style="max-width:300px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${r.comment}</td>
        <td>
          <button class="btn btn-secondary btn-sm delete-review-row" style="color:var(--accent);" data-id="${r.id}"><i class="fas fa-trash-can"></i> Delete</button>
        </td>
      `;

      tr.querySelector(".delete-review-row").addEventListener("click", async () => {
        if (confirm("Are you sure you want to delete this review?")) {
          await mockApi.deleteReview(r.id);
          showNotification("Review deleted successfully.", "success");
          loadReviewsPanel();
        }
      });

      tbody.appendChild(tr);
    });

  } catch (err) {
    console.error(err);
    tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="color:var(--accent);">Error loading reviews list.</td></tr>`;
  }
}

// --- PANEL 4: USERS ACCESS CONTROL ---
async function loadUsersPanel() {
  const tbody = document.getElementById("admin-users-tbody");
  if (!tbody) return;

  tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="padding:2rem;"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>`;

  try {
    const users = db.getUsers();
    tbody.innerHTML = "";

    users.forEach(u => {
      const tr = document.createElement("tr");
      
      const badgeHtml = u.isAdmin 
        ? '<span class="role-badge badge-admin">Admin</span>' 
        : '<span class="role-badge badge-user">User</span>';

      const actionText = u.isAdmin ? 'Revoke Admin' : 'Make Admin';
      const isSelf = u.id === adminUser.id;

      let actionBtnHtml = `<button class="btn btn-secondary btn-sm toggle-role-btn" data-id="${u.id}">${actionText}</button>`;
      if (isSelf) {
        actionBtnHtml = `<span class="text-muted" style="font-size:0.8rem; font-style:italic;">Active Session</span>`;
      }

      tr.innerHTML = `
        <td><img class="user-avatar-sm" src="${u.profileImage}" alt="${u.username}"></td>
        <td style="font-weight:600;">${u.username}</td>
        <td>${u.email}</td>
        <td>${badgeHtml}</td>
        <td>${actionBtnHtml}</td>
      `;

      if (!isSelf) {
        tr.querySelector(".toggle-role-btn").addEventListener("click", async () => {
          const newRole = !u.isAdmin;
          if (confirm(`Are you sure you want to change ${u.username}'s privilege level?`)) {
            await mockApi.updateProfile(u.id, { isAdmin: newRole });
            showNotification(`Updated role for ${u.username}.`, "success");
            loadUsersPanel();
          }
        });
      }

      tbody.appendChild(tr);
    });

  } catch (err) {
    console.error(err);
    tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="color:var(--accent);">Error loading users dataset.</td></tr>`;
  }
}

// --- CRUD MODAL OPERATIONS ---
function initDestModal() {
  const modal = document.getElementById("dest-modal");
  const openBtn = document.getElementById("add-dest-btn");
  const closeBtn = document.getElementById("close-dest-modal");
  const form = document.getElementById("dest-form");

  if (!modal || !openBtn || !closeBtn || !form) return;

  // Open modal for adding
  openBtn.addEventListener("click", () => {
    form.reset();
    document.getElementById("dest-form-id").value = "";
    document.getElementById("dest-modal-title").innerText = "Add Secret Destination";
    modal.classList.add("open");
  });

  closeBtn.addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("dest-form-id").value;
    const data = {
      name: document.getElementById("dest-name").value.trim(),
      country: document.getElementById("dest-country").value.trim(),
      category: document.getElementById("dest-category").value,
      duration: document.getElementById("dest-duration").value.trim(),
      description: document.getElementById("dest-desc").value.trim(),
      history: document.getElementById("dest-history").value.trim(),
      travelTips: document.getElementById("dest-tips").value.trim(),
      latitude: parseFloat(document.getElementById("dest-lat").value),
      longitude: parseFloat(document.getElementById("dest-lon").value),
      difficulty: document.getElementById("dest-difficulty").value,
      bestSeason: document.getElementById("dest-season").value,
      budget: document.getElementById("dest-budget").value,
      images: [
        document.getElementById("dest-images").value.trim() || "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80"
      ]
    };

    try {
      if (id) {
        // Edit Mode
        await mockApi.updateDestination(id, data);
        showNotification(`Updated ${data.name} details successfully.`, "success");
      } else {
        // Create Mode
        await mockApi.createDestination(data);
        showNotification(`Successfully added ${data.name} to exploration records.`, "success");
      }

      modal.classList.remove("open");
      loadDestsPanel();

    } catch (err) {
      showNotification(err.message, "error");
    }
  });
}

function openEditDestModal(dest) {
  const modal = document.getElementById("dest-modal");
  const form = document.getElementById("dest-form");
  if (!modal || !form) return;

  // Fill in form values
  document.getElementById("dest-form-id").value = dest.id;
  document.getElementById("dest-modal-title").innerText = "Edit Destination";
  
  document.getElementById("dest-name").value = dest.name;
  document.getElementById("dest-country").value = dest.country;
  document.getElementById("dest-category").value = dest.category;
  document.getElementById("dest-duration").value = dest.duration || "";
  document.getElementById("dest-desc").value = dest.description;
  document.getElementById("dest-history").value = dest.history || "";
  
  // Format travel tips back to string
  const tips = Array.isArray(dest.travelTips) 
    ? dest.travelTips.join(". ") 
    : dest.travelTips || "";
  document.getElementById("dest-tips").value = tips;

  document.getElementById("dest-lat").value = dest.latitude;
  document.getElementById("dest-lon").value = dest.longitude;
  document.getElementById("dest-difficulty").value = dest.difficulty;
  document.getElementById("dest-season").value = dest.bestSeason;
  document.getElementById("dest-budget").value = dest.budget;
  document.getElementById("dest-images").value = dest.images[0] || "";

  modal.classList.add("open");
}
