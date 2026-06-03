# Hidden Places Explorer

Hidden Places Explorer is a fully responsive, modern travel discovery platform that helps travelers discover hidden gems, secret destinations, unexplored locations, local experiences, secluded waterfalls/beaches, mountain villages, and offbeat travel spots around the world.

The design combines elements of **Airbnb**, **National Geographic Travel**, and a modern travel startup, using premium design aesthetics such as:
- HSL tailored color schemes with fluid dark/light themes.
- Glassmorphism overlays and blur elements (`backdrop-filter`).
- Micro-interactions (hover scaling, star selects, side drawer slides).
- Leaflet map integration with custom marker popups.
- Meteorological integrations (live temperature/humidity forecasts via Open-Meteo).
- Animated statistics counters.
- Advanced filters, sorting, and side-by-side place comparisons (up to 3 destinations).
- A complete personalized Dashboard (profile edit modal, visited checklist tracker, written reviews lists, and an AI recommendation matches engine).
- Full Admin moderation panel (destination CRUD, review deletions, user privilege toggling, and Chart.js analytics visualizations).

---

## Default Login Credentials

Use the following pre-seeded credentials to test the prototype:

### 1. General User
*   **Email:** `sam@example.com`
*   **Password:** `password123`

### 2. Admin User
*   **Email:** `admin@hiddenplaces.com`
*   **Password:** `adminpassword`

---

## Project Structure

```
/
├── index.html                 # Landing Page
├── explore.html               # Advanced Explorer, Filters & Comparisons
├── details.html               # Destination details, map, weather, reviews
├── map.html                   # Full-screen Leaflet interactive map page
├── auth.html                  # Flip-tab Login & Registration page
├── dashboard.html             # Profile, bookmarks, visited checklist, AI recs
├── admin.html                 # Analytics charts, CRUD modals, review/user manager
├── css/
│   ├── main.css               # Variables, light/dark themes, resets, shimmers
│   ├── landing.css            # Hero, stats, category cards, traveler stories
│   ├── explore.css            # Results grid, sidebar filters, comparison panels
│   ├── details.css            # Galleries, Leaflet frames, weather grids, reviews
│   ├── dashboard.css          # Profile cards, tab lists, stats graphs, check-lists
│   ├── admin.css              # Stat metrics, analytics canvases, data tables
│   └── components.css         # Navigation bar, common cards, modals, toast alerts
├── js/
│   ├── mockData.js            # Initial seed database
│   ├── storage.js             # LocalStorage wrapper (database simulation)
│   ├── mockApi.js             # Simulated REST API layer (Promises & delays)
│   ├── app.js                 # Global nav scrolling, mobile menus, themes, alerts
│   ├── landing.js             # Search redirects, counter triggers, featured lists
│   ├── explore.js             # Grid listings, real-time filtering, comparison engine
│   ├── details.js             # Galleries clicks, map pins, weather fetches, reviews CRUD
│   ├── dashboard.js           # Profiler edit submits, tab toggles, visited toggles, AI recs
│   └── admin.js               # Statistics metrics, Chart.js instances, CRUD events
└── server/                    # Production Backend API
    ├── package.json           # Dependencies and startup scripts
    ├── server.js              # Express app, routers, protect middleware, JWT auth
    ├── config/db.js           # Mongoose DB connection configurations
    └── models/Schemas.js      # User, Destination, Review, and Favorite schemas
```

---

## Getting Started

### 1. Run Frontend Client Prototype (Instantly)
You can open this project and test all interactive features **directly in your browser** without running a web server!
1. Open the project folder on your local system.
2. Double-click `index.html` to open it in your browser.
3. Switch to **Dark Mode** via the moon icon in the navbar.
4. Try logging in as the Admin user (`admin@hiddenplaces.com` / `adminpassword`) and head to the **Admin** link in the navbar to add new places or manage reviews. Your changes will persist across page reloads using your browser's `localStorage` database wrapper.

### 2. Run Backend REST API Server
To spin up the production backend server using MongoDB:
1. Ensure you have **Node.js** and **MongoDB** installed on your system.
2. Open your terminal and navigate to the `/server` directory:
   ```bash
   cd server
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create a `.env` file in the `/server` directory and add your configurations:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/hidden_places
   JWT_SECRET=your_super_secret_jwt_key
   ```
5. Start the server (Development mode with nodemon):
   ```bash
   npm run dev
   ```
6. The server will spin up on `http://localhost:5000`.

---

## Transitioning Frontend to use production API

Our frontend database layer is structured inside [mockApi.js](file:///d:/hidden%20places%20explorer%20website/js/mockApi.js) using standard asynchronous JS Promises. To transition the front-end to connect to the Node.js Express server:
1. Create a `js/api.js` file.
2. Implement fetch requests pointing to your Express endpoints (e.g. `http://localhost:5000/api/destinations`), attaching the JWT token saved in `localStorage` inside the headers:
   ```javascript
   const token = localStorage.getItem('token');
   const response = await fetch('http://localhost:5000/api/destinations', {
     headers: { 'Authorization': `Bearer ${token}` }
   });
   ```
3. Replace the script references in your HTML pages:
   Change:
   ```html
   <script src="js/mockApi.js"></script>
   ```
   To:
   ```html
   <script src="js/api.js"></script>
   ```
