// Seed data for the Hidden Places Explorer platform
const defaultDestinations = [
  {
    id: "dest-1",
    name: "Oneonta Gorge",
    country: "United States",
    category: "Waterfalls",
    description: "A narrow, lush river gorge in the Columbia River Gorge area. High basalt walls covered in moss and ferns form a magical canyon that ends in a stunning hidden waterfall. Wading through cold chest-high water is required to reach the falls, making it a thrilling and secluded adventure.",
    history: "Formed over millions of years by volcanic flows and the Missoula Floods, the gorge has long been a place of wonder. It was designated a protected natural area to preserve its unique microclimate that allows rare ferns and mosses to thrive.",
    travelTips: "Bring sturdy water shoes, a waterproof bag for electronics, and visit early in the morning on weekdays to avoid crowds. The water can be extremely cold, so dress accordingly.",
    difficulty: "Hard",
    bestSeason: "Summer",
    budget: "Low",
    latitude: 45.5898,
    longitude: -122.0753,
    images: [
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 4.8,
    duration: "3-4 Hours",
    nearbyAttractions: ["Multnomah Falls", "Horsetail Falls", "Crown Point Vista House"]
  },
  {
    id: "dest-2",
    name: "Secret Beach of Benagil",
    country: "Portugal",
    category: "Beaches",
    description: "A breathtaking natural sea cave enclosing a secluded sandy beach, illuminated by a giant hole in the rock ceiling. Accessible only by kayak, paddleboard, or swimming from the nearby Benagil beach, this cave is a masterpiece of coastal erosion.",
    history: "Sculpted by waves battering the limestone cliffs over thousands of years, this cave has been a shelter for local fishermen during storms. In recent years, it has become recognized as one of the world's most spectacular natural wonders.",
    travelTips: "Rent a kayak or stand-up paddleboard early in the morning to beat the tour boats. Avoid swimming there if the sea is rough, as currents near the cave entrance can be dangerous.",
    difficulty: "Medium",
    bestSeason: "Spring",
    budget: "Medium",
    latitude: 37.0872,
    longitude: -8.4237,
    images: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1543731068-7e0f5beff43a?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 4.9,
    duration: "2-3 Hours",
    nearbyAttractions: ["Marinha Beach", "Carvoeiro Boardwalk", "Algar Seco Caves"]
  },
  {
    id: "dest-3",
    name: "Tsingy de Bemaraha",
    country: "Madagascar",
    category: "Mountains",
    description: "A geological wonderland of razor-sharp limestone towers and pinnacles, known as 'tsingy' (where one cannot walk barefoot). This UNESCO World Heritage site features suspension bridges, deep canyons, and rare wildlife like white lemurs residing in the cracks of the stone forests.",
    history: "The limestone structures were carved out of marine sediments deposited millions of years ago when Madagascar was submerged. Tectonic uplift and tropical acid rain subsequently dissolved the stone, creating the sharp labyrinth we see today.",
    travelTips: "Hire an official local guide to navigate the harness trails. Bring plenty of water and wear durable hiking boots that can withstand sharp rocks.",
    difficulty: "Hard",
    bestSeason: "Autumn",
    budget: "High",
    latitude: -19.1412,
    longitude: 44.8122,
    images: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 4.7,
    duration: "2 Days",
    nearbyAttractions: ["Avenue of the Baobabs", "Kirindy Forest", "Morondava Beach"]
  },
  {
    id: "dest-4",
    name: "Crooked Forest",
    country: "Poland",
    category: "Forests",
    description: "A grove of about 400 oddly-shaped pine trees with sharp 90-degree bends at their base, all bending northward. Surrounded by a normal straight pine forest, this mystical grove remains an unsolved mystery, with theories ranging from snowstorms to human manipulation.",
    history: "Planted around 1930, the trees grew for 7-10 years before being bent by an unknown human tool or natural force. The outbreak of World War II in 1939 halted whatever plans the growers had, leaving behind a haunting forest archive.",
    travelTips: "Great for photography in the late afternoon when light filters through the curved trunks. Easily combined with a trip to the nearby town of Gryfino.",
    difficulty: "Easy",
    bestSeason: "Autumn",
    budget: "Low",
    latitude: 53.2137,
    longitude: 14.4761,
    images: [
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 4.5,
    duration: "1-2 Hours",
    nearbyAttractions: ["Oder Delta Nature Park", "Szczecin Castle", "Gryfino Aquapark"]
  },
  {
    id: "dest-5",
    name: "Shirakawa-go",
    country: "Japan",
    category: "Villages",
    description: "A historic mountain village famous for its traditional farmhouses with steep, thatched gassho-zukuri ('constructed like hands in prayer') roofs. Surrounded by majestic pine-covered mountains and rice paddies, the village feels suspended in time, especially when covered in deep winter snow.",
    history: "Declared a UNESCO World Heritage site in 1995, the houses are built to withstand the region's massive winter snowfalls. For centuries, the villagers raised silkworms in the spacious attics to sustain themselves during the isolated winter months.",
    travelTips: "Book a stay in a traditional farmhouse guesthouse (Minshuku) months in advance. Make sure to walk up to the Shiroyama Viewpoint for a panoramic view of the entire valley.",
    difficulty: "Easy",
    bestSeason: "Winter",
    budget: "High",
    latitude: 36.2581,
    longitude: 136.9064,
    images: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 4.9,
    duration: "1 Day",
    nearbyAttractions: ["Takayama Historic District", "Gokayama Village", "Mount Haku National Park"]
  },
  {
    id: "dest-6",
    name: "Melissani Lake Cave",
    country: "Greece",
    category: "Lakes",
    description: "A spectacular underground lake cave on Kefalonia Island. The cave's roof collapsed centuries ago, allowing sunlight to stream inside, creating an ethereal turquoise glow on the crystal-clear water. Boatmen take visitors on a magical ride through the caves.",
    history: "In Greek mythology, Melissani was the Cave of the Nymphs, where the nymph Melisanthe drowned herself after being rejected by the god Pan. In 1951, it was rediscovered by modern explorers who found ancient figurines inside.",
    travelTips: "Visit between 11:30 AM and 1:30 PM when the sun is directly overhead, creating the most intense blue light rays in the water. Cameras ready!",
    difficulty: "Easy",
    bestSeason: "Summer",
    budget: "Medium",
    latitude: 38.2573,
    longitude: 20.6235,
    images: [
      "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 4.6,
    duration: "2 Hours",
    nearbyAttractions: ["Myrtos Beach", "Drogarati Cave", "Sami Town Harbor"]
  },
  {
    id: "dest-7",
    name: "Hang Son Doong",
    country: "Vietnam",
    category: "Caves",
    description: "The world's largest natural cave, hidden deep in the jungles of Phong Nha-Ke Bang National Park. So massive it contains its own fast-flowing subterranean river, a localized weather system, clouds, and a lush rainforest growing inside massive collapsed sinkholes.",
    history: "First found by a local logger named Ho Khanh in 1991, its entrance was lost again due to the roaring wind and water noises. It was finally mapped in 2009 by the British Cave Research Association, revealing its record-breaking scale.",
    travelTips: "Visits are strictly regulated and expensive, requiring a multi-day jungle trek. Book over a year in advance with the licensed tour operator.",
    difficulty: "Hard",
    bestSeason: "Spring",
    budget: "High",
    latitude: 17.4578,
    longitude: 106.2875,
    images: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1520201163981-8cc95007dd2a?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 5.0,
    duration: "4 Days",
    nearbyAttractions: ["Paradise Cave", "Phong Nha Cave", "Dark Cave Adventure"]
  },
  {
    id: "dest-8",
    name: "Huacachina Oasis",
    country: "Peru",
    category: "Desert Gems",
    description: "A shimmering natural lagoon surrounded by palm trees, tucked deep within the towering sand dunes of southwestern Peru. It is a peaceful green jewel in a vast desert landscape, famous for dune buggy riding and sandboarding.",
    history: "According to local legend, the lagoon was created when a beautiful native princess bathed there. When startled by a hunter, she fled, her veil becoming the sand dunes and her reflection forming the emerald waters.",
    travelTips: "Try sandboarding in the late afternoon. Stick around to watch the sunset from the top of the highest dune overlooking the oasis.",
    difficulty: "Medium",
    bestSeason: "Winter",
    budget: "Medium",
    latitude: -14.0875,
    longitude: -75.7633,
    images: [
      "https://images.unsplash.com/photo-1472214222541-d510753a4979?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 4.7,
    duration: "1-2 Days",
    nearbyAttractions: ["Paracas National Reserve", "Nazca Lines", "Ica Wine Vineyards"]
  }
];

const defaultUsers = [
  {
    id: "user-1",
    username: "wanderlust_sam",
    email: "sam@example.com",
    password: "password123", // in production, hash this
    profileImage: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80",
    bio: "Adventure photographer and off-grid camping enthusiast. Seeking the world's most remote corners and capturing them through my lens.",
    interests: ["Waterfalls", "Caves", "Mountains"],
    isAdmin: false,
    createdAt: "2026-01-10T12:00:00.000Z"
  },
  {
    id: "user-2",
    username: "admin_traveler",
    email: "admin@hiddenplaces.com",
    password: "adminpassword",
    profileImage: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80",
    bio: "Head editor of Hidden Places Explorer. Dedicated to validating secret destinations and keeping the community safe.",
    interests: ["Villages", "Lakes", "Forests", "Desert Gems"],
    isAdmin: true,
    createdAt: "2025-12-01T09:00:00.000Z"
  }
];

const defaultReviews = [
  {
    id: "rev-1",
    userId: "user-1",
    destinationId: "dest-1",
    rating: 5,
    comment: "This was hands down the most incredible hike I have ever done! Wading through the gorge felt like stepping into an ancient fantasy world. Wear good shoes!",
    createdAt: "2026-05-12T14:32:00.000Z"
  },
  {
    id: "rev-2",
    userId: "user-2",
    destinationId: "dest-1",
    rating: 4,
    comment: "Stunning basalt walls. The log jam near the entrance can be tricky to climb over. Not recommended for very small children, but a must-see for hikers.",
    createdAt: "2026-05-20T10:15:00.000Z"
  },
  {
    id: "rev-3",
    userId: "user-1",
    destinationId: "dest-2",
    rating: 5,
    comment: "Rented a kayak from Benagil beach at 7 AM. We had the cave to ourselves for a full 20 minutes before tour boats arrived. Absolute magic.",
    createdAt: "2026-04-18T08:45:00.000Z"
  },
  {
    id: "rev-4",
    userId: "user-2",
    destinationId: "dest-5",
    rating: 5,
    comment: "Shirakawa-go looks like a fairytale under winter snow. The warmth of the guesthouse owner and the Hida beef dinner were outstanding.",
    createdAt: "2026-02-14T19:20:00.000Z"
  }
];

const defaultFavorites = [
  {
    id: "fav-1",
    userId: "user-1",
    destinationId: "dest-1"
  },
  {
    id: "fav-2",
    userId: "user-1",
    destinationId: "dest-2"
  }
];

// Exporting to window for simple browser inclusion
window.defaultDestinations = defaultDestinations;
window.defaultUsers = defaultUsers;
window.defaultReviews = defaultReviews;
window.defaultFavorites = defaultFavorites;
