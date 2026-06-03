// User Dashboard Page Functionality

let activeUser = null;

document.addEventListener("DOMContentLoaded", () => {
  initDashboard();
});

async function initDashboard() {
  // 1. Auth check
  activeUser = db.getCurrentUser();
  if (!activeUser) {
    showNotification("Access denied. Please log in first.", "error");
    setTimeout(() => {
      window.location.href = "auth.html?mode=login";
    }, 1000);
    return;
  }

  // 2. Populate profile details
  renderUserProfile();

  // 3. Tab switching binding
  initTabSwitcher();

  // 4. Load panel contents
  loadFavoritesPanel();
  loadReviewsPanel();
  loadStatsPanel();
  loadRecommendationsPanel();

  // 5. Profile Edit Modal bindings
  initProfileEditModal();
}

// --- POPULATE PROFILE CARD ---
function renderUserProfile() {
  document.getElementById("profile-avatar").src = activeUser.profileImage;
  document.getElementById("profile-username").innerText = activeUser.username;
  
  const joinDate = new Date(activeUser.createdAt).toLocaleDateString("en-US", { year: 'numeric', month: 'long' });
  document.getElementById("profile-date-joined").innerText = `Joined ${joinDate}`;
  
  document.getElementById("profile-bio").innerText = activeUser.bio || "No biography written yet.";

  // Interests tags
  const tagsContainer = document.getElementById("profile-interests-tags");
  tagsContainer.innerHTML = "";
  if (activeUser.interests && activeUser.interests.length > 0) {
    activeUser.interests.forEach(interest => {
      const span = document.createElement("span");
      span.className = "interest-tag";
      span.innerText = interest;
      tagsContainer.appendChild(span);
    });
  } else {
    tagsContainer.innerHTML = `<span class="text-muted" style="font-size: 0.8rem; font-style: italic;">No interests selected</span>`;
  }
}

// --- TAB SWITCHER LOGIC ---
function initTabSwitcher() {
  const tabs = document.querySelectorAll(".dash-tab");
  const panels = document.querySelectorAll(".dash-panel");

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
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
    });
  });
}

// --- PANEL 1: SAVED PLACES ---
async function loadFavoritesPanel() {
  const grid = document.getElementById("favorites-grid");
  if (!grid) return;

  grid.innerHTML = `
    <div class="skeleton-card"><div class="skeleton skeleton-img"></div><div class="skeleton-body"><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text"></div></div></div>
    <div class="skeleton-card"><div class="skeleton skeleton-img"></div><div class="skeleton-body"><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text"></div></div></div>
  `;

  try {
    const favorites = await mockApi.getFavoritesForUser(activeUser.id);
    grid.innerHTML = "";

    if (favorites.length === 0) {
      grid.innerHTML = `
        <div class="text-center" style="grid-column: 1/-1; padding: 3rem 0;">
          <i class="fa-regular fa-heart" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem; opacity: 0.5;"></i>
          <h4>No saved places</h4>
          <p class="text-muted" style="margin-top: 0.25rem;">Browse and save offbeat travel destinations to see them here.</p>
        </div>
      `;
      return;
    }

    favorites.forEach(dest => {
      const card = document.createElement("div");
      card.className = "place-card glass-effect";
      card.innerHTML = `
        <div class="card-img-wrapper">
          <img class="card-img" src="${dest.images[0]}" alt="${dest.name}">
          <span class="card-badge">${dest.category}</span>
          <button class="card-favorite-btn active" data-id="${dest.id}" title="Remove Bookmark">
            <i class="fas fa-heart"></i>
          </button>
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span><i class="fas fa-map-marker-alt"></i> ${dest.country}</span>
            <span class="card-rating"><i class="fas fa-star"></i> ${dest.rating}</span>
          </div>
          <h3 class="card-title">${dest.name}</h3>
          <p class="card-desc">${dest.description}</p>
          <div class="card-footer">
            <a href="details.html?id=${dest.id}" class="btn btn-primary btn-sm">View details</a>
          </div>
        </div>
      `;

      card.querySelector(".card-favorite-btn").addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();

        await mockApi.toggleFavorite(activeUser.id, dest.id);
        showNotification(`Removed ${dest.name} from saved places`, "info");
        
        // Reload panels
        loadFavoritesPanel();
        loadRecommendationsPanel();
      });

      grid.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    grid.innerHTML = `<p class="text-muted text-center" style="grid-column: 1/-1;">Could not load favorites.</p>`;
  }
}

// --- PANEL 2: MY REVIEWS ---
async function loadReviewsPanel() {
  const container = document.getElementById("dashboard-reviews-grid");
  if (!container) return;

  container.innerHTML = `<div class="text-center" style="padding: 2rem;"><i class="fas fa-spinner fa-spin" style="font-size: 1.5rem; color: var(--primary);"></i></div>`;

  try {
    const reviews = await mockApi.getReviewsByUser(activeUser.id);
    container.innerHTML = "";

    if (reviews.length === 0) {
      container.innerHTML = `
        <div class="text-center" style="padding: 3rem 0;">
          <i class="fa-regular fa-comments" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem; opacity: 0.5;"></i>
          <h4>No reviews posted</h4>
          <p class="text-muted" style="margin-top: 0.25rem;">Reviews you write on destination pages will be logged here.</p>
        </div>
      `;
      return;
    }

    reviews.forEach(r => {
      const date = new Date(r.createdAt).toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' });
      const item = document.createElement("div");
      item.className = "dash-review-item";
      
      const starsHtml = '<i class="fas fa-star" style="color:var(--star-color);"></i>'.repeat(r.rating) + '<i class="far fa-star" style="color:var(--star-color);"></i>'.repeat(5 - r.rating);

      item.innerHTML = `
        <div class="dash-review-item-header">
          <div>
            <h4 class="dash-review-title">${r.destinationName} <span>(${r.destinationCountry})</span></h4>
            <div class="stars-row" style="margin-top: 0.15rem; font-size: 0.75rem;">${starsHtml}</div>
          </div>
          <div class="dash-review-actions">
            <button class="btn btn-secondary btn-sm delete-dash-review" data-id="${r.id}"><i class="fas fa-trash-can"></i> Delete</button>
          </div>
        </div>
        <p class="dash-review-comment">${r.comment}</p>
        <span class="dash-review-date">Written on ${date}</span>
      `;

      item.querySelector(".delete-dash-review").addEventListener("click", async () => {
        if (confirm("Are you sure you want to delete this review?")) {
          await mockApi.deleteReview(r.id);
          showNotification("Review deleted successfully.", "success");
          loadReviewsPanel();
        }
      });

      container.appendChild(item);
    });
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p class="text-muted text-center">Failed to load reviews.</p>`;
  }
}

// --- PANEL 3: TRAVEL STATS & CHECKLIST ---
function loadStatsPanel() {
  const checklistGrid = document.getElementById("visited-checklist-grid");
  const countText = document.getElementById("visited-count-text");
  const pctText = document.getElementById("visited-pct-text");
  const progressOuter = document.getElementById("visited-progress-bar");

  if (!checklistGrid || !countText || !pctText || !progressOuter) return;

  const dests = db.getDestinations();
  
  // Load visited array from localStorage
  const dbVisitedKey = `hpe_visited_${activeUser.id}`;
  let visitedList = JSON.parse(localStorage.getItem(dbVisitedKey)) || [];

  const updateStatsDisplay = () => {
    const total = dests.length;
    const visitedCount = visitedList.filter(id => dests.some(d => d.id === id)).length;
    
    countText.innerText = `${visitedCount} / ${total}`;
    
    const pct = total > 0 ? Math.round((visitedCount / total) * 100) : 0;
    pctText.innerText = `${pct}%`;
    progressOuter.style.width = `${pct}%`;
  };

  updateStatsDisplay();

  // Populate Checklist Grid
  checklistGrid.innerHTML = "";
  dests.forEach(dest => {
    const isVisited = visitedList.includes(dest.id);
    const label = document.createElement("label");
    label.className = "visited-checkbox-label";
    label.innerHTML = `
      <input type="checkbox" class="visited-checkbox" data-id="${dest.id}" ${isVisited ? 'checked' : ''}>
      <span>${dest.name}</span>
    `;

    label.querySelector(".visited-checkbox").addEventListener("change", (e) => {
      const box = e.currentTarget;
      const destId = box.getAttribute("data-id");

      if (box.checked) {
        if (!visitedList.includes(destId)) visitedList.push(destId);
        showNotification(`Logged ${dest.name} as visited!`, "success");
      } else {
        visitedList = visitedList.filter(id => id !== destId);
        showNotification(`Removed ${dest.name} from visited checklist`, "info");
      }

      localStorage.setItem(dbVisitedKey, JSON.stringify(visitedList));
      updateStatsDisplay();
    });

    checklistGrid.appendChild(label);
  });
}

// --- PANEL 4: AI TRAVEL RECOMMENDATIONS ---
async function loadRecommendationsPanel() {
  const container = document.getElementById("ai-recs-container");
  if (!container) return;

  container.innerHTML = "";

  const interests = activeUser.interests || [];
  if (interests.length === 0) {
    container.innerHTML = `
      <div class="text-center" style="padding: 1.5rem 0;">
        <p class="text-muted" style="margin-bottom: 1.25rem;">Select your Travel Interests inside your profile edit menu to let the AI suggest offbeat spots.</p>
        <button class="btn btn-primary btn-sm" onclick="document.getElementById('edit-profile-btn').click();">Select Interests</button>
      </div>
    `;
    return;
  }

  try {
    const dests = db.getDestinations();
    // Match destinations that fall under user's selected category interests
    const matches = dests.filter(d => interests.some(i => i.toLowerCase() === d.category.toLowerCase()));
    
    if (matches.length === 0) {
      container.innerHTML = `<p class="text-muted text-center">No exact matches in database for your categories yet.</p>`;
      return;
    }

    // Sort by rating to suggest the best ones
    matches.sort((a,b) => b.rating - a.rating);

    matches.slice(0, 3).forEach(dest => {
      const card = document.createElement("div");
      card.className = "ai-rec-card";
      card.innerHTML = `
        <img class="ai-rec-img" src="${dest.images[0]}" alt="${dest.name}">
        <div class="ai-rec-body">
          <span class="ai-rec-badge">${dest.category}</span>
          <h4 class="ai-rec-title">${dest.name}</h4>
          <p class="ai-rec-reason">We recommend this spot since you love ${dest.category.toLowerCase()} and it has an outstanding rating of ★ ${dest.rating}.</p>
          <a href="details.html?id=${dest.id}" class="btn btn-secondary btn-sm"><i class="fas fa-compass"></i> Discover</a>
        </div>
      `;
      container.appendChild(card);
    });

  } catch (err) {
    console.error(err);
    container.innerHTML = `<p class="text-muted text-center">AI recommendation module encountered an error.</p>`;
  }
}

// --- PROFILE EDIT MODAL LOGIC ---
function initProfileEditModal() {
  const modal = document.getElementById("profile-modal");
  const openBtn = document.getElementById("edit-profile-btn");
  const closeBtn = document.getElementById("close-profile-modal");
  const form = document.getElementById("edit-profile-form");
  
  if (!modal || !openBtn || !closeBtn || !form) return;

  // Inputs
  const bioInput = document.getElementById("edit-bio");
  const avatarInput = document.getElementById("edit-avatar");

  openBtn.addEventListener("click", () => {
    // Fill values
    bioInput.value = activeUser.bio || "";
    avatarInput.value = activeUser.profileImage || "";
    
    // Checkboxes
    const interestBoxes = form.querySelectorAll('input[name="interests"]');
    interestBoxes.forEach(box => {
      box.checked = activeUser.interests.includes(box.value);
    });

    modal.classList.add("open");
  });

  closeBtn.addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const selectedInterests = [];
    form.querySelectorAll('input[name="interests"]:checked').forEach(box => {
      selectedInterests.push(box.value);
    });

    try {
      const updatedUser = await mockApi.updateProfile(activeUser.id, {
        bio: bioInput.value.trim(),
        profileImage: avatarInput.value.trim() || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
        interests: selectedInterests
      });

      // Update local state references
      activeUser = updatedUser;
      
      showNotification("Profile updated successfully!", "success");
      modal.classList.remove("open");

      // Re-populate dashboard panels
      renderUserProfile();
      loadRecommendationsPanel();
      // Re-trigger auth navbar to change avatar if changed
      updateAuthNavbar();

    } catch (err) {
      showNotification(err.message, "error");
    }
  });
}
