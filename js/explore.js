// Explore Page Search & Advanced Filtering Functionality

let compareList = []; // stores destination objects for comparison

document.addEventListener("DOMContentLoaded", () => {
  initExplorePage();
});

async function initExplorePage() {
  initSidebarToggles();
  populateCountryFilter();
  readUrlParams();
  
  // Bind event listeners for real-time filtering
  const filterInputs = [
    "search-input", "filter-category", "filter-country", 
    "filter-difficulty", "filter-season", "filter-budget", "filter-rating"
  ];
  
  filterInputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", filterAndRender);
    }
  });

  const sortSelect = document.getElementById("sort-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", filterAndRender);
  }

  // Clear filters
  const clearBtn = document.getElementById("clear-filters-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      document.getElementById("search-input").value = "";
      document.getElementById("filter-category").value = "All";
      document.getElementById("filter-country").value = "All";
      document.getElementById("filter-difficulty").value = "All";
      document.getElementById("filter-season").value = "All";
      document.getElementById("filter-budget").value = "All";
      document.getElementById("filter-rating").value = "0";
      
      filterAndRender();
      showNotification("All filters cleared", "info");
    });
  }

  // Initial load
  await filterAndRender();

  // Bind comparison listeners
  initComparisonListeners();
}

// --- POPULATE COUNTRIES DYNAMICALLY ---
function populateCountryFilter() {
  const countrySelect = document.getElementById("filter-country");
  if (!countrySelect) return;

  const dests = db.getDestinations();
  const countries = [...new Set(dests.map(d => d.country))].sort();

  countries.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.innerText = c;
    countrySelect.appendChild(opt);
  });
}

// --- PARSE INCOMING URL QUERY PARAMETERS ---
function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  
  const searchParam = params.get("search");
  if (searchParam) {
    const input = document.getElementById("search-input");
    if (input) input.value = searchParam;
  }

  const categoryParam = params.get("category");
  if (categoryParam) {
    const select = document.getElementById("filter-category");
    if (select) select.value = categoryParam;
  }
}

// --- SIDEBAR DRAWER RESPONSIVENESS ---
function initSidebarToggles() {
  const openBtn = document.getElementById("open-filters-btn");
  const closeBtn = document.getElementById("close-sidebar-btn");
  const sidebar = document.getElementById("filter-sidebar");

  if (openBtn && sidebar) {
    openBtn.addEventListener("click", () => sidebar.classList.add("open"));
  }
  if (closeBtn && sidebar) {
    closeBtn.addEventListener("click", () => sidebar.classList.remove("open"));
  }
}

// --- FILTER & RENDER FUNCTION ---
async function filterAndRender() {
  const grid = document.getElementById("explore-grid");
  const itemsCountText = document.getElementById("items-count");
  if (!grid) return;

  // Show skeleton loading cards
  grid.innerHTML = `
    <div class="skeleton-card"><div class="skeleton skeleton-img"></div><div class="skeleton-body"><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text"></div><div class="skeleton skeleton-text short"></div></div></div>
    <div class="skeleton-card"><div class="skeleton skeleton-img"></div><div class="skeleton-body"><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text"></div><div class="skeleton skeleton-text short"></div></div></div>
    <div class="skeleton-card"><div class="skeleton skeleton-img"></div><div class="skeleton-body"><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text"></div><div class="skeleton skeleton-text short"></div></div></div>
  `;

  // Read current filter state
  const filters = {
    search: document.getElementById("search-input").value.trim(),
    category: document.getElementById("filter-category").value,
    country: document.getElementById("filter-country").value,
    difficulty: document.getElementById("filter-difficulty").value,
    bestSeason: document.getElementById("filter-season").value,
    budget: document.getElementById("filter-budget").value,
    rating: document.getElementById("filter-rating").value
  };

  const sort = document.getElementById("sort-select").value;

  try {
    const destinations = await mockApi.getDestinations(filters, sort);
    grid.innerHTML = "";

    if (itemsCountText) {
      itemsCountText.innerText = `${destinations.length} destination${destinations.length !== 1 ? 's' : ''} found`;
    }

    if (destinations.length === 0) {
      grid.innerHTML = `
        <div class="text-center" style="grid-column: 1/-1; padding: 3rem 0;">
          <i class="fa-solid fa-compass" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem; opacity: 0.5;"></i>
          <h3 style="margin-bottom: 0.5rem;">No places match your search</h3>
          <p class="text-muted">Try adjusting your filters or expanding your keywords.</p>
        </div>
      `;
      return;
    }

    const currentUser = db.getCurrentUser();

    for (const dest of destinations) {
      let isFav = false;
      if (currentUser) {
        isFav = await mockApi.isFavorite(currentUser.id, dest.id);
      }

      const card = document.createElement("div");
      card.className = "place-card glass-effect";
      
      const isCompared = compareList.some(item => item.id === dest.id);

      card.innerHTML = `
        <div class="card-img-wrapper">
          <img class="card-img" src="${dest.images[0]}" alt="${dest.name}" loading="lazy">
          <span class="card-badge">${dest.category}</span>
          <button class="card-favorite-btn ${isFav ? 'active' : ''}" data-id="${dest.id}" title="Save to Favorites">
            <i class="fa-regular fa-heart"></i>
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
            <a href="details.html?id=${dest.id}" class="btn btn-primary btn-sm">Details</a>
          </div>
          <!-- Comparison Checkbox -->
          <label class="card-compare-wrapper">
            <input type="checkbox" class="compare-checkbox" data-id="${dest.id}" ${isCompared ? 'checked' : ''}>
            <span>Compare Gem</span>
          </label>
        </div>
      `;

      // Favorites toggle
      card.querySelector(".card-favorite-btn").addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!currentUser) {
          showNotification("Please log in to save favorites.", "error");
          return;
        }

        const btn = e.currentTarget;
        const active = await mockApi.toggleFavorite(currentUser.id, dest.id);
        
        if (active) {
          btn.classList.add("active");
          showNotification(`Added ${dest.name} to favorites.`, "success");
        } else {
          btn.classList.remove("active");
          showNotification(`Removed ${dest.name} from favorites.`, "info");
        }
      });

      // Comparison box trigger
      card.querySelector(".compare-checkbox").addEventListener("change", (e) => {
        const checkbox = e.currentTarget;
        const destId = checkbox.getAttribute("data-id");
        
        if (checkbox.checked) {
          if (compareList.length >= 3) {
            checkbox.checked = false;
            showNotification("You can compare up to 3 places only.", "error");
            return;
          }
          compareList.push(dest);
        } else {
          compareList = compareList.filter(item => item.id !== destId);
        }
        updateComparisonBar();
      });

      grid.appendChild(card);
    }
  } catch (err) {
    console.error(err);
    grid.innerHTML = `<p class="text-muted text-center" style="grid-column: 1/-1;">Failed to load data. Please refresh.</p>`;
  }
}

// --- COMPARISON PANEL ACTIONS ---
function initComparisonListeners() {
  const compareBtn = document.getElementById("compare-btn");
  const clearCompareBtn = document.getElementById("clear-compare-btn");
  const closeCompareModal = document.getElementById("close-compare-modal");
  const modal = document.getElementById("comparison-modal");

  if (compareBtn && modal) {
    compareBtn.addEventListener("click", () => {
      renderComparisonTable();
      modal.classList.add("open");
    });
  }

  if (closeCompareModal && modal) {
    closeCompareModal.addEventListener("click", () => {
      modal.classList.remove("open");
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.remove("open");
      }
    });
  }

  if (clearCompareBtn) {
    clearCompareBtn.addEventListener("click", () => {
      compareList = [];
      updateComparisonBar();
      // Uncheck all boxes
      document.querySelectorAll(".compare-checkbox").forEach(box => box.checked = false);
    });
  }
}

function updateComparisonBar() {
  const bar = document.getElementById("comparison-bar");
  const countText = document.getElementById("compare-count");
  const chipsContainer = document.getElementById("compare-chips");
  const compareBtn = document.getElementById("compare-btn");

  if (!bar || !countText || !chipsContainer || !compareBtn) return;

  countText.innerText = compareList.length;

  if (compareList.length > 0) {
    bar.classList.add("visible");
  } else {
    bar.classList.remove("visible");
  }

  // Populate chips
  chipsContainer.innerHTML = "";
  compareList.forEach(dest => {
    const chip = document.createElement("div");
    chip.className = "compare-chip";
    chip.innerHTML = `
      <span>${dest.name}</span>
      <i class="fas fa-times-circle remove-chip-btn" data-id="${dest.id}"></i>
    `;

    chip.querySelector(".remove-chip-btn").addEventListener("click", (e) => {
      const destId = e.currentTarget.getAttribute("data-id");
      compareList = compareList.filter(item => item.id !== destId);
      updateComparisonBar();
      // Uncheck relevant checkbox
      const box = document.querySelector(`.compare-checkbox[data-id="${destId}"]`);
      if (box) box.checked = false;
    });

    chipsContainer.appendChild(chip);
  });

  // Enable/disable compare button
  compareBtn.disabled = compareList.length < 2;
}

// --- RENDER SIDE-BY-SIDE COMPARISON TABLE ---
function renderComparisonTable() {
  const wrapper = document.getElementById("compare-table-wrapper");
  if (!wrapper) return;

  if (compareList.length === 0) {
    wrapper.innerHTML = "<p style='padding: 2rem;' class='text-center'>No items selected</p>";
    return;
  }

  let tableHtml = `
    <table class="compare-table">
      <thead>
        <tr>
          <th>Attribute</th>
          ${compareList.map(dest => `<th>${dest.name}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Photo</td>
          ${compareList.map(dest => `<td><img class="compare-table-img" src="${dest.images[0]}" alt="${dest.name}"></td>`).join('')}
        </tr>
        <tr>
          <td>Country</td>
          ${compareList.map(dest => `<td><i class="fas fa-map-marker-alt"></i> ${dest.country}</td>`).join('')}
        </tr>
        <tr>
          <td>Category</td>
          ${compareList.map(dest => `<td>${dest.category}</td>`).join('')}
        </tr>
        <tr>
          <td>Rating</td>
          ${compareList.map(dest => `<td><span class="compare-table-rating"><i class="fas fa-star"></i> ${dest.rating}</span></td>`).join('')}
        </tr>
        <tr>
          <td>Estimated Budget</td>
          ${compareList.map(dest => `<td>${dest.budget}</td>`).join('')}
        </tr>
        <tr>
          <td>Difficulty</td>
          ${compareList.map(dest => `<td>${dest.difficulty}</td>`).join('')}
        </tr>
        <tr>
          <td>Best Season</td>
          ${compareList.map(dest => `<td>${dest.bestSeason}</td>`).join('')}
        </tr>
        <tr>
          <td>Duration</td>
          ${compareList.map(dest => `<td>${dest.duration || "1 Day"}</td>`).join('')}
        </tr>
        <tr>
          <td>Action</td>
          ${compareList.map(dest => `<td><a href="details.html?id=${dest.id}" class="btn btn-primary btn-sm">View</a></td>`).join('')}
        </tr>
      </tbody>
    </table>
  `;

  wrapper.innerHTML = tableHtml;
}
