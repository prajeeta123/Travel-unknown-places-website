// Mock REST API Layer for Hidden Places Explorer
// Simulates network latency (300-600ms) using Promises

const API_DELAY = 400; // milliseconds

const apiDelay = (data) => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), API_DELAY);
  });
};

const apiDelayError = (errMsg) => {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error(errMsg)), API_DELAY);
  });
};

const mockApi = {
  // --- AUTHENTICATION API ---
  login: async (email, password) => {
    const users = db.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) {
      return apiDelayError("Invalid email or password.");
    }
    // Set session (excluding password)
    const sessionUser = { ...user };
    delete sessionUser.password;
    db.setCurrentUser(sessionUser);
    return apiDelay(sessionUser);
  },

  register: async (username, email, password) => {
    const users = db.getUsers();
    
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return apiDelayError("An account with this email already exists.");
    }
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      return apiDelayError("Username is already taken.");
    }

    const newUser = {
      id: "user-" + Date.now(),
      username,
      email,
      password,
      profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
      bio: "Newly joined explorer ready to discover the world's secrets.",
      interests: [],
      isAdmin: false,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    db.saveUsers(users);

    const sessionUser = { ...newUser };
    delete sessionUser.password;
    db.setCurrentUser(sessionUser);
    return apiDelay(sessionUser);
  },

  updateProfile: async (userId, updatedFields) => {
    const users = db.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) return apiDelayError("User not found.");

    users[index] = { ...users[index], ...updatedFields };
    db.saveUsers(users);

    // Update active session
    const sessionUser = { ...users[index] };
    delete sessionUser.password;
    db.setCurrentUser(sessionUser);

    return apiDelay(sessionUser);
  },

  getCurrentUser: async () => {
    return apiDelay(db.getCurrentUser());
  },

  logout: async () => {
    db.logout();
    return apiDelay(true);
  },

  // --- DESTINATIONS API ---
  getDestinations: async (filters = {}, sort = "") => {
    let dests = db.getDestinations();

    // 1. Search filter
    if (filters.search) {
      const q = filters.search.toLowerCase();
      dests = dests.filter(d => 
        d.name.toLowerCase().includes(q) || 
        d.country.toLowerCase().includes(q) || 
        d.category.toLowerCase().includes(q) || 
        d.description.toLowerCase().includes(q)
      );
    }

    // 2. Category filter
    if (filters.category && filters.category !== "All") {
      dests = dests.filter(d => d.category.toLowerCase() === filters.category.toLowerCase());
    }

    // 3. Country filter
    if (filters.country && filters.country !== "All") {
      dests = dests.filter(d => d.country.toLowerCase() === filters.country.toLowerCase());
    }

    // 4. Difficulty filter
    if (filters.difficulty && filters.difficulty !== "All") {
      dests = dests.filter(d => d.difficulty.toLowerCase() === filters.difficulty.toLowerCase());
    }

    // 5. Season filter
    if (filters.bestSeason && filters.bestSeason !== "All") {
      dests = dests.filter(d => d.bestSeason.toLowerCase() === filters.bestSeason.toLowerCase());
    }

    // 6. Budget filter
    if (filters.budget && filters.budget !== "All") {
      dests = dests.filter(d => d.budget.toLowerCase() === filters.budget.toLowerCase());
    }

    // 7. Rating filter
    if (filters.rating) {
      const minRating = parseFloat(filters.rating);
      dests = dests.filter(d => d.rating >= minRating);
    }

    // Sorting
    if (sort) {
      if (sort === "rating") {
        dests.sort((a, b) => b.rating - a.rating);
      } else if (sort === "popular") {
        // Mock popularity using ID character sum or rating
        dests.sort((a, b) => b.rating * 10 - a.rating * 10);
      } else if (sort === "newest") {
        dests.sort((a, b) => b.id.localeCompare(a.id));
      } else if (sort === "saved") {
        const favs = db.getFavorites();
        const getFavCount = (destId) => favs.filter(f => f.destinationId === destId).length;
        dests.sort((a, b) => getFavCount(b.id) - getFavCount(a.id));
      }
    }

    return apiDelay(dests);
  },

  getDestinationById: async (id) => {
    const dests = db.getDestinations();
    const dest = dests.find(d => d.id === id);
    if (!dest) return apiDelayError("Destination not found.");
    
    // Add to recently viewed
    db.addRecentlyViewed(id);
    return apiDelay(dest);
  },

  createDestination: async (data) => {
    const dests = db.getDestinations();
    const newDest = {
      id: "dest-" + Date.now(),
      name: data.name,
      country: data.country,
      category: data.category,
      description: data.description,
      difficulty: data.difficulty || "Medium",
      bestSeason: data.bestSeason || "Summer",
      budget: data.budget || "Medium",
      latitude: parseFloat(data.latitude) || 0,
      longitude: parseFloat(data.longitude) || 0,
      images: data.images && data.images.length > 0 ? data.images : [
        "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80"
      ],
      rating: 5.0, // default new rating
      duration: data.duration || "1 Day",
      nearbyAttractions: data.nearbyAttractions || []
    };

    dests.push(newDest);
    db.saveDestinations(dests);
    return apiDelay(newDest);
  },

  updateDestination: async (id, data) => {
    const dests = db.getDestinations();
    const idx = dests.findIndex(d => d.id === id);
    if (idx === -1) return apiDelayError("Destination not found.");

    dests[idx] = { ...dests[idx], ...data };
    db.saveDestinations(dests);
    return apiDelay(dests[idx]);
  },

  deleteDestination: async (id) => {
    let dests = db.getDestinations();
    dests = dests.filter(d => d.id !== id);
    db.saveDestinations(dests);

    // Clean up associated favorites and reviews
    let favs = db.getFavorites();
    favs = favs.filter(f => f.destinationId !== id);
    db.saveFavorites(favs);

    let revs = db.getReviews();
    revs = revs.filter(r => r.destinationId !== id);
    db.saveReviews(revs);

    return apiDelay(true);
  },

  // --- REVIEWS API ---
  getReviewsForDestination: async (destId) => {
    const reviews = db.getReviews();
    const users = db.getUsers();
    
    const filteredReviews = reviews
      .filter(r => r.destinationId === destId)
      .map(r => {
        const u = users.find(user => user.id === r.userId);
        return {
          ...r,
          username: u ? u.username : "anonymous_traveler",
          userAvatar: u ? u.profileImage : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&h=50&q=80"
        };
      });

    return apiDelay(filteredReviews.reverse());
  },

  getReviewsByUser: async (userId) => {
    const reviews = db.getReviews();
    const dests = db.getDestinations();
    
    const userReviews = reviews
      .filter(r => r.userId === userId)
      .map(r => {
        const d = dests.find(dest => dest.id === r.destinationId);
        return {
          ...r,
          destinationName: d ? d.name : "Unknown Destination",
          destinationCountry: d ? d.country : ""
        };
      });
      
    return apiDelay(userReviews.reverse());
  },

  addReview: async (destId, rating, comment) => {
    const currentUser = db.getCurrentUser();
    if (!currentUser) return apiDelayError("You must be logged in to leave a review.");

    const reviews = db.getReviews();
    const newReview = {
      id: "rev-" + Date.now(),
      userId: currentUser.id,
      destinationId: destId,
      rating: parseInt(rating),
      comment,
      createdAt: new Date().toISOString()
    };

    reviews.push(newReview);
    db.saveReviews(reviews);

    // Re-calculate average rating for destination
    const dests = db.getDestinations();
    const idx = dests.findIndex(d => d.id === destId);
    if (idx !== -1) {
      const destReviews = reviews.filter(r => r.destinationId === destId);
      const sum = destReviews.reduce((acc, curr) => acc + curr.rating, 0);
      const avg = destReviews.length > 0 ? parseFloat((sum / destReviews.length).toFixed(1)) : 5.0;
      dests[idx].rating = avg;
      db.saveDestinations(dests);
    }

    return apiDelay(newReview);
  },

  deleteReview: async (reviewId) => {
    let reviews = db.getReviews();
    const review = reviews.find(r => r.id === reviewId);
    if (!review) return apiDelayError("Review not found.");

    const destId = review.destinationId;
    reviews = reviews.filter(r => r.id !== reviewId);
    db.saveReviews(reviews);

    // Re-calculate average rating for destination
    const dests = db.getDestinations();
    const idx = dests.findIndex(d => d.id === destId);
    if (idx !== -1) {
      const destReviews = reviews.filter(r => r.destinationId === destId);
      const sum = destReviews.reduce((acc, curr) => acc + curr.rating, 0);
      const avg = destReviews.length > 0 ? parseFloat((sum / destReviews.length).toFixed(1)) : 5.0;
      dests[idx].rating = avg;
      db.saveDestinations(dests);
    }

    return apiDelay(true);
  },

  // --- FAVORITES API ---
  getFavoritesForUser: async (userId) => {
    const favs = db.getFavorites();
    const dests = db.getDestinations();
    
    const userFavIds = favs.filter(f => f.userId === userId).map(f => f.destinationId);
    const favoriteDests = dests.filter(d => userFavIds.includes(d.id));
    
    return apiDelay(favoriteDests);
  },

  toggleFavorite: async (userId, destId) => {
    let favs = db.getFavorites();
    const idx = favs.findIndex(f => f.userId === userId && f.destinationId === destId);
    
    let isFav = false;
    if (idx !== -1) {
      favs.splice(idx, 1); // remove favorite
    } else {
      favs.push({
        id: "fav-" + Date.now(),
        userId,
        destinationId: destId
      });
      isFav = true;
    }
    
    db.saveFavorites(favs);
    return apiDelay(isFav);
  },

  isFavorite: async (userId, destId) => {
    const favs = db.getFavorites();
    const exists = favs.some(f => f.userId === userId && f.destinationId === destId);
    return apiDelay(exists);
  },

  // --- WEATHER API (Integration & Fallback) ---
  getWeather: async (lat, lon) => {
    try {
      // Use dynamic mock forecasts depending on Latitude/Longitude to keep code reliable
      // Or make a call to open-meteo (free, no key required).
      // Let's implement open-meteo query with a local fallback if offline or request fails.
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Weather request failed");
      
      const data = await response.json();
      
      // Parse weather codes to text descriptors
      const codeMap = {
        0: "Clear Sky",
        1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast",
        45: "Foggy", 48: "Depositing Rime Fog",
        51: "Light Drizzle", 53: "Moderate Drizzle", 55: "Dense Drizzle",
        61: "Light Rain", 63: "Moderate Rain", 65: "Heavy Rain",
        71: "Light Snow", 73: "Moderate Snow", 75: "Heavy Snow",
        80: "Light Rain Showers", 81: "Moderate Rain Showers", 82: "Violent Rain Showers",
        95: "Thunderstorm"
      };

      const weatherText = codeMap[data.current_weather.weathercode] || "Partly Cloudy";
      
      const forecast = data.daily.time.slice(0, 3).map((time, i) => {
        const date = new Date(time);
        const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
        return {
          day: dayName,
          tempMax: Math.round(data.daily.temperature_2m_max[i]),
          tempMin: Math.round(data.daily.temperature_2m_min[i]),
          condition: codeMap[data.daily.weathercode[i]] || "Mild"
        };
      });

      return apiDelay({
        temp: Math.round(data.current_weather.temperature),
        condition: weatherText,
        humidity: 62, // Static mock humidity as current_weather doesn't give it directly
        forecast: forecast
      });
    } catch (e) {
      console.warn("Using fallback weather data due to:", e.message);
      // Beautiful default fallback weather data based on season
      return apiDelay({
        temp: 24,
        condition: "Sunny & Mild",
        humidity: 55,
        forecast: [
          { day: "Tomorrow", tempMax: 26, tempMin: 18, condition: "Sunny" },
          { day: "Day After", tempMax: 25, tempMin: 17, condition: "Partly Cloudy" },
          { day: "Next Day", tempMax: 23, tempMin: 16, condition: "Light Showers" }
        ]
      });
    }
  },

  // --- ADMIN ANALYTICS API ---
  getAdminStats: async () => {
    const dests = db.getDestinations();
    const reviews = db.getReviews();
    const users = db.getUsers();
    const favs = db.getFavorites();

    const totalRatings = reviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = reviews.length > 0 ? parseFloat((totalRatings / reviews.length).toFixed(1)) : 5.0;

    // Group reviews by rating for graph
    const ratingDist = [0, 0, 0, 0, 0]; // 1 star to 5 star
    reviews.forEach(r => {
      if (r.rating >= 1 && r.rating <= 5) {
        ratingDist[r.rating - 1]++;
      }
    });

    // Count by category
    const categoryCounts = {};
    dests.forEach(d => {
      categoryCounts[d.category] = (categoryCounts[d.category] || 0) + 1;
    });

    return apiDelay({
      destinationsCount: dests.length,
      reviewsCount: reviews.length,
      usersCount: users.length,
      favoritesCount: favs.length,
      avgRating,
      ratingDistribution: ratingDist,
      categoryDistribution: categoryCounts
    });
  }
};

// Export to window
window.mockApi = mockApi;
