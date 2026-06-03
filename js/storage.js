// LocalStorage Database Wrapper for Hidden Places Explorer

const DB_KEYS = {
  DESTINATIONS: "hpe_destinations",
  USERS: "hpe_users",
  REVIEWS: "hpe_reviews",
  FAVORITES: "hpe_favorites",
  CURRENT_USER: "hpe_current_user",
  RECENTLY_VIEWED: "hpe_recently_viewed"
};

// Initialize database with seed data if empty
function initDatabase() {
  if (!localStorage.getItem(DB_KEYS.DESTINATIONS)) {
    localStorage.setItem(DB_KEYS.DESTINATIONS, JSON.stringify(window.defaultDestinations || []));
  }
  if (!localStorage.getItem(DB_KEYS.USERS)) {
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify(window.defaultUsers || []));
  }
  if (!localStorage.getItem(DB_KEYS.REVIEWS)) {
    localStorage.setItem(DB_KEYS.REVIEWS, JSON.stringify(window.defaultReviews || []));
  }
  if (!localStorage.getItem(DB_KEYS.FAVORITES)) {
    localStorage.setItem(DB_KEYS.FAVORITES, JSON.stringify(window.defaultFavorites || []));
  }
  if (!localStorage.getItem(DB_KEYS.RECENTLY_VIEWED)) {
    localStorage.setItem(DB_KEYS.RECENTLY_VIEWED, JSON.stringify([]));
  }
}

// Generic Storage Accessors
const db = {
  get: (key) => {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error(`Error reading ${key} from localStorage`, e);
      return null;
    }
  },
  set: (key, val) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      console.error(`Error writing ${key} to localStorage`, e);
      return false;
    }
  },

  // Destinations CRUD
  getDestinations: () => db.get(DB_KEYS.DESTINATIONS) || [],
  saveDestinations: (dests) => db.set(DB_KEYS.DESTINATIONS, dests),

  // Users CRU
  getUsers: () => db.get(DB_KEYS.USERS) || [],
  saveUsers: (users) => db.set(DB_KEYS.USERS, users),

  // Reviews CRUD
  getReviews: () => db.get(DB_KEYS.REVIEWS) || [],
  saveReviews: (reviews) => db.set(DB_KEYS.REVIEWS, reviews),

  // Favorites CRUD
  getFavorites: () => db.get(DB_KEYS.FAVORITES) || [],
  saveFavorites: (favs) => db.set(DB_KEYS.FAVORITES, favs),

  // Authentication Session
  getCurrentUser: () => db.get(DB_KEYS.CURRENT_USER),
  setCurrentUser: (user) => db.set(DB_KEYS.CURRENT_USER, user),
  logout: () => {
    localStorage.removeItem(DB_KEYS.CURRENT_USER);
  },

  // Recently Viewed
  getRecentlyViewed: () => db.get(DB_KEYS.RECENTLY_VIEWED) || [],
  addRecentlyViewed: (id) => {
    let list = db.getRecentlyViewed();
    // remove duplicate if it exists
    list = list.filter(item => item !== id);
    // add to beginning
    list.unshift(id);
    // limit to 6 items
    if (list.length > 6) list.pop();
    db.set(DB_KEYS.RECENTLY_VIEWED, list);
  }
};

// Initialize on load
initDatabase();

// Export to window
window.db = db;
