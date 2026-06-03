// Landing Page Functionality

document.addEventListener("DOMContentLoaded", () => {
  initHeroSearch();
  initCounters();
  loadFeaturedDestinations();
  loadRecentlyViewed();
  initNewsletter();
});

// --- HERO SEARCH SUBMISSION ---
function initHeroSearch() {
  const form = document.getElementById("hero-search-form");
  const queryInput = document.getElementById("hero-search-query");

  if (!form || !queryInput) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const query = queryInput.value.trim();
    if (query) {
      window.location.href = `explore.html?search=${encodeURIComponent(query)}`;
    }
  });
}

// --- ANIMATED COUNTERS ---
function initCounters() {
  const counters = document.querySelectorAll(".counter-number");
  if (counters.length === 0) return;

  const runCounter = (counter) => {
    const target = +counter.getAttribute("data-target");
    const speed = 200; // lower is faster
    const increment = target / speed;

    let count = 0;
    const updateCount = () => {
      count += increment;
      if (count < target) {
        counter.innerText = Math.floor(count) + "+";
        setTimeout(updateCount, 1);
      } else {
        counter.innerText = target + "+";
      }
    };
    updateCount();
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        runCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

// --- LOAD FEATURED PLACES ---
async function loadFeaturedDestinations() {
  const grid = document.getElementById("featured-grid");
  if (!grid) return;

  try {
    // Fetch all places, sort by rating, limit to 3
    const dests = await mockApi.getDestinations({}, "rating");
    const featured = dests.slice(0, 3);
    
    grid.innerHTML = ""; // Clear skeletons
    
    const currentUser = db.getCurrentUser();

    for (const dest of featured) {
      let isFav = false;
      if (currentUser) {
        isFav = await mockApi.isFavorite(currentUser.id, dest.id);
      }

      const card = document.createElement("div");
      card.className = "place-card glass-effect animate-fade-in-up";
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
            <a href="details.html?id=${dest.id}" class="btn btn-primary btn-sm">View Details</a>
          </div>
        </div>
      `;

      // Event listener for favorite button
      card.querySelector(".card-favorite-btn").addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (!currentUser) {
          showNotification("Please log in to save favorites.", "error");
          setTimeout(() => {
            window.location.href = "auth.html?mode=login";
          }, 1500);
          return;
        }

        const btn = e.currentTarget;
        const destId = btn.getAttribute("data-id");
        const active = await mockApi.toggleFavorite(currentUser.id, destId);
        
        if (active) {
          btn.classList.add("active");
          showNotification(`Added ${dest.name} to favorites.`, "success");
        } else {
          btn.classList.remove("active");
          showNotification(`Removed ${dest.name} from favorites.`, "info");
        }
      });

      grid.appendChild(card);
    }
  } catch (err) {
    console.error("Error loading featured destinations", err);
    grid.innerHTML = `<p class="text-muted text-center" style="grid-column: 1/-1;">Could not load featured places. Please reload.</p>`;
  }
}

// --- LOAD RECENTLY VIEWED ---
async function loadRecentlyViewed() {
  const section = document.getElementById("recent-section");
  const grid = document.getElementById("recent-grid");
  
  if (!section || !grid) return;

  const recentIds = db.getRecentlyViewed();
  if (recentIds.length === 0) {
    section.style.display = "none";
    return;
  }

  section.style.display = "block";
  grid.innerHTML = "";

  const currentUser = db.getCurrentUser();
  const limit = Math.min(recentIds.length, 3);

  for (let i = 0; i < limit; i++) {
    const id = recentIds[i];
    try {
      const dest = await mockApi.getDestinationById(id);
      
      let isFav = false;
      if (currentUser) {
        isFav = await mockApi.isFavorite(currentUser.id, dest.id);
      }

      const card = document.createElement("div");
      card.className = "place-card glass-effect";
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
            <a href="details.html?id=${dest.id}" class="btn btn-secondary btn-sm">View Details</a>
          </div>
        </div>
      `;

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

      grid.appendChild(card);
    } catch (e) {
      console.warn(`Could not load recently viewed item ID: ${id}`);
    }
  }
}

// --- NEWSLETTER SIGNUP ---
function initNewsletter() {
  const form = document.getElementById("newsletter-form");
  const emailInput = document.getElementById("newsletter-email");

  if (!form || !emailInput) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    if (email) {
      showNotification("Subscribed successfully! Welcome to the Secret Letter.", "success");
      emailInput.value = "";
    }
  });
}
