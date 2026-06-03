// Full-Screen Map Page Functionality

let globalMapInstance = null;
let mapMarkersList = []; // stores active marker references
let allDestinations = [];

document.addEventListener("DOMContentLoaded", () => {
  initMapPage();
});

async function initMapPage() {
  initSidebarToggles();
  initLeafletExploreMap();
  
  try {
    allDestinations = await mockApi.getDestinations();
    
    // Initial render
    filterMapLocations();
    
    // Bind filter listener
    const categorySelect = document.getElementById("map-category-select");
    if (categorySelect) {
      categorySelect.addEventListener("change", filterMapLocations);
    }
  } catch (err) {
    console.error("Failed to load map destinations", err);
    showNotification("Failed to load map data.", "error");
  }
}

// --- SIDEBAR DRAWER RESPONSIVENESS ---
function initSidebarToggles() {
  const openBtn = document.getElementById("map-open-sidebar-btn");
  const closeBtn = document.getElementById("map-close-sidebar-btn");
  const sidebar = document.getElementById("map-sidebar");

  if (openBtn && sidebar) {
    openBtn.addEventListener("click", () => sidebar.classList.add("open"));
  }
  if (closeBtn && sidebar) {
    closeBtn.addEventListener("click", () => sidebar.classList.remove("open"));
  }
}

// --- LEAFLET GLOBAL CONTAINER SETUP ---
function initLeafletExploreMap() {
  const mapContainer = document.getElementById("leaflet-explore-map");
  if (!mapContainer) return;

  // Initialize map centered roughly on Europe/Mid-Atlantic to fit global coords nicely
  globalMapInstance = L.map("leaflet-explore-map").setView([20.0, 0.0], 3);

  // Setup Tile Layers (Dark/Light Map style depends on active theme attribute)
  const isDarkTheme = document.documentElement.getAttribute("data-theme") === "dark";
  const tileUrl = isDarkTheme 
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' 
    : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  L.tileLayer(tileUrl, {
    attribution: '&copy; <a href="https://carto.com/">CARTO</a>'
  }).addTo(globalMapInstance);

  // Sync theme switch with tile layout
  const themeToggle = document.querySelector(".theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      // Re-trigger tile source change
      setTimeout(() => {
        const isDarkNow = document.documentElement.getAttribute("data-theme") === "dark";
        const newTileUrl = isDarkNow 
          ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' 
          : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
        
        // Remove existing layers and re-add
        globalMapInstance.eachLayer(layer => {
          if (layer instanceof L.TileLayer) {
            globalMapInstance.removeLayer(layer);
          }
        });

        L.tileLayer(newTileUrl, {
          attribution: '&copy; <a href="https://carto.com/">CARTO</a>'
        }).addTo(globalMapInstance);
      }, 100);
    });
  }
}

// --- FILTER & RENDER MARKERS & SIDEBAR LIST ---
function filterMapLocations() {
  const select = document.getElementById("map-category-select");
  const listContainer = document.getElementById("map-locations-list");
  if (!select || !listContainer || !globalMapInstance) return;

  const category = select.value;

  // Clear existing markers from map
  mapMarkersList.forEach(m => globalMapInstance.removeLayer(m));
  mapMarkersList = [];

  // Filter local destinations list
  const filtered = category === "All" 
    ? allDestinations 
    : allDestinations.filter(d => d.category.toLowerCase() === category.toLowerCase());

  // Clear list HTML
  listContainer.innerHTML = "";

  if (filtered.length === 0) {
    listContainer.innerHTML = `<p class="text-muted text-center" style="padding: 1.5rem 0;">No locations in this category.</p>`;
    return;
  }

  // Create markers and sidebar elements
  filtered.forEach(dest => {
    // 1. Map Marker
    const marker = L.marker([dest.latitude, dest.longitude]).addTo(globalMapInstance);
    
    // Popup HTML template
    const popupHtml = `
      <div class="map-popup">
        <img class="map-popup-img" src="${dest.images[0]}" alt="${dest.name}">
        <div class="map-popup-body">
          <div class="map-popup-header">
            <span>${dest.category}</span>
            <span><i class="fas fa-star" style="color:var(--star-color);"></i> ${dest.rating}</span>
          </div>
          <h4 class="map-popup-title">${dest.name}</h4>
          <p class="map-popup-desc">${dest.description.substring(0, 75)}...</p>
          <a href="details.html?id=${dest.id}" class="map-popup-btn">View Details</a>
        </div>
      </div>
    `;
    
    marker.bindPopup(popupHtml);
    
    // Add custom metadata properties to the marker object to reference later
    marker.destId = dest.id;
    mapMarkersList.push(marker);

    // 2. Sidebar card element
    const card = document.createElement("div");
    card.className = "map-location-item";
    card.setAttribute("data-id", dest.id);
    card.innerHTML = `
      <div class="item-meta">
        <span>${dest.category}</span>
        <span class="item-rating"><i class="fas fa-star"></i> ${dest.rating}</span>
      </div>
      <h4 class="item-title">${dest.name}</h4>
      <span class="item-country"><i class="fas fa-map-marker-alt"></i> ${dest.country}</span>
    `;

    // Click handler to zoom map onto coordinates and trigger popup
    card.addEventListener("click", () => {
      // Highlight card active state
      document.querySelectorAll(".map-location-item").forEach(item => item.classList.remove("active"));
      card.classList.add("active");

      // Center map & open popup
      globalMapInstance.setView([dest.latitude, dest.longitude], 13, {
        animate: true,
        duration: 1.2
      });
      
      marker.openPopup();

      // Auto close sidebar on mobile screen
      const sidebar = document.getElementById("map-sidebar");
      if (sidebar && window.innerWidth <= 900) {
        sidebar.classList.remove("open");
      }
    });

    listContainer.appendChild(card);
  });

  // Fit bounds if multiple markers exist, or center map
  if (mapMarkersList.length > 0) {
    const group = new L.featureGroup(mapMarkersList);
    globalMapInstance.fitBounds(group.getBounds().pad(0.15));
  }
}
