// Destination Details Page Functionality

let currentDestId = null;
let currentDestCoords = [0, 0];
let detailsMapInstance = null;

document.addEventListener("DOMContentLoaded", () => {
  initDetailsPage();
});

async function initDetailsPage() {
  const params = new URLSearchParams(window.location.search);
  const destId = params.get("id");

  if (!destId) {
    showNotification("Destination ID missing. Redirecting...", "error");
    setTimeout(() => {
      window.location.href = "explore.html";
    }, 1500);
    return;
  }

  currentDestId = destId;

  try {
    const dest = await mockApi.getDestinationById(destId);
    currentDestCoords = [dest.latitude, dest.longitude];

    // Populates fields
    populateDetails(dest);
    
    // Initialise elements
    initGallery(dest);
    initDetailsMap(dest);
    loadWeather(dest.latitude, dest.longitude);
    initFavButton(dest);
    initShareActions(dest);
    
    // Reviews
    loadReviews();
    initReviewForm();

    // Related Places
    loadRelatedPlaces(dest.category, dest.id);

  } catch (err) {
    console.error(err);
    document.getElementById("details-loader-container").innerHTML = `
      <div class="text-center" style="grid-column: 1/-1; padding: 5rem 0;">
        <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: var(--accent); margin-bottom: 1.5rem;"></i>
        <h2>Destination Not Found</h2>
        <p class="text-muted" style="margin-bottom: 2rem;">The secret place you are looking for does not exist or has been removed.</p>
        <a href="explore.html" class="btn btn-primary">Back to Explore</a>
      </div>
    `;
  }
}

// --- POPULATE DESTINATION TEXT FIELDS ---
function populateDetails(dest) {
  // Breadcrumb
  document.getElementById("breadcrumb-place").innerText = dest.name;

  // Title block
  document.getElementById("place-name").innerText = dest.name;
  document.getElementById("place-country").innerText = dest.country;

  // Overview texts
  document.getElementById("place-desc-text").innerText = dest.description;
  document.getElementById("place-history-text").innerText = dest.history || "No historical logs available yet.";

  // Tips section
  const tipsBox = document.getElementById("place-tips-box");
  tipsBox.innerHTML = "";
  if (dest.travelTips) {
    const tipsList = document.createElement("ul");
    tipsList.className = "tips-list";
    
    // Split tips by newline or custom separator if it's a block, or make an array
    const tipsArray = Array.isArray(dest.travelTips) 
      ? dest.travelTips 
      : dest.travelTips.split(". ").filter(t => t.trim() !== "");
      
    tipsArray.forEach(tip => {
      const li = document.createElement("li");
      li.innerText = tip;
      tipsList.appendChild(li);
    });
    tipsBox.appendChild(tipsList);
  } else {
    tipsBox.innerText = "No travel tips reported yet. Travel carefully!";
  }

  // Coords display
  document.getElementById("coordinates-text").innerText = `${dest.latitude.toFixed(4)}° N, ${dest.longitude.toFixed(4)}° E`;

  // Sidebar Metadata
  document.getElementById("sidebar-category").innerText = dest.category;
  document.getElementById("meta-difficulty").innerText = dest.difficulty;
  document.getElementById("meta-season").innerText = dest.bestSeason;
  document.getElementById("meta-budget").innerText = dest.budget;
  document.getElementById("meta-duration").innerText = dest.duration || "1 Day";

  // Nearby Attractions
  const nearbyList = document.getElementById("nearby-attractions-list");
  nearbyList.innerHTML = "";
  if (dest.nearbyAttractions && dest.nearbyAttractions.length > 0) {
    dest.nearbyAttractions.forEach(sight => {
      const li = document.createElement("li");
      li.innerText = sight;
      nearbyList.appendChild(li);
    });
  } else {
    nearbyList.innerHTML = "<li>No nearby sights documented yet.</li>";
  }

  // Reveal actual page contents
  document.getElementById("details-loader-container").style.display = "none";
  document.getElementById("details-content").style.display = "grid";
}

// --- GALLERY MANAGEMENT ---
function initGallery(dest) {
  const mainImg = document.getElementById("gallery-main-img");
  const thumbnails = document.getElementById("gallery-thumbnails");
  const zoomBox = document.querySelector(".main-img-box");

  if (!mainImg || !thumbnails || !zoomBox) return;

  // Set default main image
  mainImg.src = dest.images[0];
  mainImg.alt = dest.name;

  // Lightbox click on main image
  zoomBox.addEventListener("click", () => {
    window.openLightbox(mainImg.src);
  });

  // Populate thumbnails
  thumbnails.innerHTML = "";
  dest.images.forEach((imgUrl, i) => {
    const thumb = document.createElement("img");
    thumb.className = `thumbnail-img ${i === 0 ? 'active' : ''}`;
    thumb.src = imgUrl;
    thumb.alt = `${dest.name} thumbnail ${i + 1}`;

    thumb.addEventListener("click", () => {
      // Remove active states
      document.querySelectorAll(".thumbnail-img").forEach(t => t.classList.remove("active"));
      // Add active state to clicked
      thumb.classList.add("active");
      // Change main image
      mainImg.src = imgUrl;
    });

    thumbnails.appendChild(thumb);
  });
}

// --- MAP ENGINE INITIALIZATION ---
function initDetailsMap(dest) {
  const mapContainer = document.getElementById("details-map");
  if (!mapContainer) return;

  // Check if Map Instance already exists
  if (detailsMapInstance) {
    detailsMapInstance.remove();
  }

  // Setup Leaflet map
  detailsMapInstance = L.map('details-map').setView([dest.latitude, dest.longitude], 13);

  // Use attractive slate theme tiles from CartoDB (Voyager)
  const isDarkTheme = document.documentElement.getAttribute("data-theme") === "dark";
  const tileUrl = isDarkTheme 
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' 
    : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  L.tileLayer(tileUrl, {
    attribution: '&copy; <a href="https://carto.com/">CARTO</a>'
  }).addTo(detailsMapInstance);

  // Custom marker
  const marker = L.marker([dest.latitude, dest.longitude]).addTo(detailsMapInstance);
  marker.bindPopup(`
    <div style="font-family:'Outfit',sans-serif; padding:0.25rem;">
      <h4 style="margin-bottom:0.25rem; font-size:1rem;">${dest.name}</h4>
      <p style="margin:0; font-size:0.85rem; color:var(--text-muted);"><i class="fas fa-compass"></i> ${dest.category}</p>
    </div>
  `).openPopup();
}

// --- FETCH METEOROLOGICAL WEATHER API ---
async function loadWeather(lat, lon) {
  const loading = document.getElementById("weather-loading");
  const content = document.getElementById("weather-content");
  
  if (!loading || !content) return;

  loading.style.display = "block";
  content.style.display = "none";

  try {
    const weather = await mockApi.getWeather(lat, lon);
    
    document.getElementById("weather-temp").innerText = `${weather.temp}°C`;
    document.getElementById("weather-condition").innerText = weather.condition;
    document.getElementById("weather-humidity").innerText = `${weather.humidity}%`;

    // Forecast items
    const forecastGrid = document.getElementById("weather-forecast");
    forecastGrid.innerHTML = "";

    weather.forecast.forEach(item => {
      const row = document.createElement("div");
      row.className = "forecast-day-row";
      row.innerHTML = `
        <span class="forecast-day-name">${item.day}</span>
        <span class="forecast-day-condition">${item.condition}</span>
        <span class="forecast-day-temps">
          <span class="forecast-temp-max">${item.tempMax}°</span>
          <span class="forecast-temp-min">${item.tempMin}°</span>
        </span>
      `;
      forecastGrid.appendChild(row);
    });

    loading.style.display = "none";
    content.style.display = "block";
  } catch (err) {
    console.error(err);
    loading.innerHTML = `<p class="text-muted text-center" style="font-size:0.8rem;">Could not fetch weather data.</p>`;
  }
}

// --- FAVORITE BUTTON SETUP ---
async function initFavButton(dest) {
  const favBtn = document.getElementById("detail-fav-btn");
  if (!favBtn) return;

  const currentUser = db.getCurrentUser();

  const updateFavBtnState = async () => {
    if (currentUser) {
      const active = await mockApi.isFavorite(currentUser.id, dest.id);
      if (active) {
        favBtn.classList.add("active");
        favBtn.innerHTML = '<i class="fas fa-heart"></i>';
      } else {
        favBtn.classList.remove("active");
        favBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
      }
    }
  };

  await updateFavBtnState();

  favBtn.addEventListener("click", async () => {
    if (!currentUser) {
      showNotification("Please log in to save favorites.", "error");
      setTimeout(() => {
        window.location.href = "auth.html?mode=login";
      }, 1500);
      return;
    }

    const active = await mockApi.toggleFavorite(currentUser.id, dest.id);
    await updateFavBtnState();

    if (active) {
      showNotification(`Added ${dest.name} to favorites.`, "success");
    } else {
      showNotification(`Removed ${dest.name} from favorites.`, "info");
    }
  });
}

// --- SHARING UTILITIES ---
function initShareActions(dest) {
  const copyBtn = document.getElementById("share-copy-btn");
  const twitterBtn = document.getElementById("share-twitter-btn");

  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(window.location.href);
      showNotification("Link copied to clipboard!", "success");
    });
  }

  if (twitterBtn) {
    twitterBtn.addEventListener("click", () => {
      const tweetText = encodeURIComponent(`Check out this beautiful hidden gem I found on Hidden Places Explorer: ${dest.name} (${dest.country})!`);
      const tweetUrl = encodeURIComponent(window.location.href);
      window.open(`https://twitter.com/intent/tweet?text=${tweetText}&url=${tweetUrl}`, "_blank");
    });
  }
}

// --- RENDER REVIEWS ---
async function loadReviews() {
  const list = document.getElementById("reviews-list");
  const avgText = document.getElementById("summary-avg-rating");
  const countText = document.getElementById("summary-review-count");
  const avgStars = document.getElementById("summary-avg-stars");
  const barsContainer = document.getElementById("rating-bars-container");

  if (!list || !avgText || !countText || !avgStars || !barsContainer) return;

  try {
    const reviews = await mockApi.getReviewsForDestination(currentDestId);
    list.innerHTML = "";

    const count = reviews.length;
    countText.innerText = `${count} review${count !== 1 ? 's' : ''}`;

    if (count === 0) {
      avgText.innerText = "0.0";
      avgStars.innerHTML = '<i class="far fa-star"></i>'.repeat(5);
      list.innerHTML = `<p class="text-muted text-center" style="padding: 1.5rem 0;">No reviews written yet. Be the first to share your experience!</p>`;
      
      // Clear breakdown bars
      barsContainer.innerHTML = [5, 4, 3, 2, 1].map(stars => `
        <div class="rating-bar-row">
          <span class="rating-bar-label">${stars} Stars</span>
          <div class="rating-bar-outer"><div class="rating-bar-inner" style="width: 0%"></div></div>
          <span class="rating-bar-percent">0%</span>
        </div>
      `).join('');
      return;
    }

    // Average
    const sum = reviews.reduce((acc, curr) => acc + curr.rating, 0);
    const avg = parseFloat((sum / count).toFixed(1));
    avgText.innerText = avg;

    // Average Stars icons
    let starHtml = "";
    const fullStars = Math.floor(avg);
    const halfStar = avg % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;
    
    starHtml += '<i class="fas fa-star"></i>'.repeat(fullStars);
    if (halfStar) starHtml += '<i class="fas fa-star-half-alt"></i>';
    starHtml += '<i class="far fa-star"></i>'.repeat(emptyStars);
    avgStars.innerHTML = starHtml;

    // Rating distribution
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => dist[r.rating]++);

    barsContainer.innerHTML = "";
    [5, 4, 3, 2, 1].forEach(stars => {
      const rateCount = dist[stars];
      const pct = Math.round((rateCount / count) * 100);
      
      const row = document.createElement("div");
      row.className = "rating-bar-row";
      row.innerHTML = `
        <span class="rating-bar-label">${stars} Star${stars !== 1 ? 's' : ''}</span>
        <div class="rating-bar-outer"><div class="rating-bar-inner" style="width: ${pct}%"></div></div>
        <span class="rating-bar-percent">${pct}%</span>
      `;
      barsContainer.appendChild(row);
    });

    // Populate reviews list
    const currentUser = db.getCurrentUser();

    reviews.forEach(r => {
      const date = new Date(r.createdAt).toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' });
      const item = document.createElement("div");
      item.className = "review-item";
      
      const starRatingHtml = '<i class="fas fa-star"></i>'.repeat(r.rating) + '<i class="far fa-star"></i>'.repeat(5 - r.rating);

      let deleteBtnHtml = "";
      if (currentUser && (currentUser.id === r.userId || currentUser.isAdmin)) {
        deleteBtnHtml = `<span class="delete-review-btn" data-id="${r.id}"><i class="fas fa-trash-can"></i> Delete review</span>`;
      }

      item.innerHTML = `
        <div class="review-item-header">
          <div class="review-user-info">
            <img class="review-user-avatar" src="${r.userAvatar}" alt="${r.username}">
            <div>
              <span class="review-user-name">${r.username}</span>
              <div class="stars-row" style="margin: 0.1rem 0 0 0; font-size: 0.75rem;">${starRatingHtml}</div>
            </div>
          </div>
          <span class="review-date">${date}</span>
        </div>
        <p class="review-comment">${r.comment}</p>
        ${deleteBtnHtml}
      `;

      if (deleteBtnHtml !== "") {
        item.querySelector(".delete-review-btn").addEventListener("click", async (e) => {
          const revId = e.currentTarget.getAttribute("data-id");
          if (confirm("Are you sure you want to delete this review?")) {
            await mockApi.deleteReview(revId);
            showNotification("Review deleted successfully.", "success");
            loadReviews(); // Refresh review items and average score
          }
        });
      }

      list.appendChild(item);
    });
  } catch (err) {
    console.error(err);
    list.innerHTML = `<p class="text-muted text-center">Failed to load reviews.</p>`;
  }
}

// --- REVIEW FORM LOGIC ---
function initReviewForm() {
  const form = document.getElementById("review-form");
  const commentInput = document.getElementById("review-comment");

  if (!form || !commentInput) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const currentUser = db.getCurrentUser();
    if (!currentUser) {
      showNotification("Please log in to submit a review.", "error");
      setTimeout(() => {
        window.location.href = "auth.html?mode=login";
      }, 1500);
      return;
    }

    const ratingVal = form.querySelector('input[name="review-rating"]:checked');
    if (!ratingVal) {
      showNotification("Please select a star rating.", "error");
      return;
    }

    const comment = commentInput.value.trim();
    if (!comment) {
      showNotification("Please enter your comments.", "error");
      return;
    }

    try {
      await mockApi.addReview(currentDestId, ratingVal.value, comment);
      showNotification("Review submitted successfully!", "success");
      
      // Reset form fields
      form.reset();
      
      // Reload reviews
      loadReviews();
    } catch (err) {
      showNotification(err.message, "error");
    }
  });
}

// --- LOAD RELATED PLACES ---
async function loadRelatedPlaces(category, currentId) {
  const grid = document.getElementById("related-grid");
  const section = document.getElementById("related-section");
  if (!grid || !section) return;

  try {
    const dests = await mockApi.getDestinations({ category });
    // Filter out current place
    const related = dests.filter(d => d.id !== currentId).slice(0, 3);

    if (related.length === 0) {
      section.style.display = "none";
      return;
    }

    section.style.display = "block";
    grid.innerHTML = "";

    const currentUser = db.getCurrentUser();

    for (const dest of related) {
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
          <button class="card-favorite-btn ${isFav ? 'active' : ''}" data-id="${dest.id}">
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
            <a href="details.html?id=${dest.id}" class="btn btn-secondary btn-sm" style="width:100%;">View details</a>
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
    }

  } catch (err) {
    console.error(err);
    section.style.display = "none";
  }
}
