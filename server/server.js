const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const connectDB = require('./config/db');
const { User, Destination, Review, Favorite } = require('./models/Schemas');

require('dotenv').config();

// Connect to MongoDB
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'hidden_places_secret_key_1234';

// --- AUTHENTICATION MIDDLEWARES ---
const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) {
        return res.status(401).json({ message: 'User not found' });
      }
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }
  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as an admin' });
  }
};

// --- AUTH ROUTES ---
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({ username, email, password });
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      _id: user._id,
      username: user.username,
      email: user.email,
      profileImage: user.profileImage,
      bio: user.bio,
      interests: user.interests,
      isAdmin: user.isAdmin,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });
      res.json({
        _id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio,
        interests: user.interests,
        isAdmin: user.isAdmin,
        token
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- USER ROUTES ---
app.put('/api/users/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      user.bio = req.body.bio || user.bio;
      user.profileImage = req.body.profileImage || user.profileImage;
      user.interests = req.body.interests || user.interests;

      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        profileImage: updatedUser.profileImage,
        bio: updatedUser.bio,
        interests: updatedUser.interests,
        isAdmin: updatedUser.isAdmin
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/users/:id/role', protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      user.isAdmin = req.body.isAdmin !== undefined ? req.body.isAdmin : user.isAdmin;
      await user.save();
      res.json({ message: 'User role updated successfully' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/users', protect, admin, async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- DESTINATIONS ROUTES ---
app.get('/api/destinations', async (req, res) => {
  try {
    const { search, category, country, difficulty, bestSeason, budget, rating } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { country: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (category && category !== 'All') query.category = category;
    if (country && country !== 'All') query.country = country;
    if (difficulty && difficulty !== 'All') query.difficulty = difficulty;
    if (bestSeason && bestSeason !== 'All') query.bestSeason = bestSeason;
    if (budget && budget !== 'All') query.budget = budget;
    if (rating) query.rating = { $gte: parseFloat(rating) };

    const destinations = await Destination.find(query);
    res.json(destinations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/destinations/:id', async (req, res) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (destination) {
      res.json(destination);
    } else {
      res.status(404).json({ message: 'Destination not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/destinations', protect, admin, async (req, res) => {
  try {
    const newDestination = await Destination.create(req.body);
    res.status(201).json(newDestination);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/destinations/:id', protect, admin, async (req, res) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (destination) {
      Object.assign(destination, req.body);
      const updatedDest = await destination.save();
      res.json(updatedDest);
    } else {
      res.status(404).json({ message: 'Destination not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.delete('/api/destinations/:id', protect, admin, async (req, res) => {
  try {
    const destination = await Destination.findByIdAndDelete(req.params.id);
    if (destination) {
      // Clean up reviews and favorites
      await Review.deleteMany({ destinationId: req.params.id });
      await Favorite.deleteMany({ destinationId: req.params.id });
      res.json({ message: 'Destination removed' });
    } else {
      res.status(404).json({ message: 'Destination not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- REVIEWS ROUTES ---
app.get('/api/reviews/destination/:destId', async (req, res) => {
  try {
    const reviews = await Review.find({ destinationId: req.params.destId })
      .populate('userId', 'username profileImage')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/reviews/user/:userId', protect, async (req, res) => {
  try {
    const reviews = await Review.find({ userId: req.params.userId })
      .populate('destinationId', 'name country')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/reviews', protect, async (req, res) => {
  const { destinationId, rating, comment } = req.body;
  try {
    const review = await Review.create({
      userId: req.user._id,
      destinationId,
      rating,
      comment
    });

    // Re-calculate average rating for destination
    const reviews = await Review.find({ destinationId });
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Destination.findByIdAndUpdate(destinationId, { rating: parseFloat(avg.toFixed(1)) });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.delete('/api/reviews/:id', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (review) {
      // Allow if author or admin
      if (review.userId.toString() !== req.user._id.toString() && !req.user.isAdmin) {
        return res.status(403).json({ message: 'Not authorized to delete this review' });
      }

      const destId = review.destinationId;
      await Review.findByIdAndDelete(req.params.id);

      // Re-calculate rating
      const reviews = await Review.find({ destinationId: destId });
      const avg = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) : 5.0;
      await Destination.findByIdAndUpdate(destId, { rating: parseFloat(avg.toFixed(1)) });

      res.json({ message: 'Review removed' });
    } else {
      res.status(404).json({ message: 'Review not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- FAVORITES ROUTES ---
app.get('/api/favorites', protect, async (req, res) => {
  try {
    const favorites = await Favorite.find({ userId: req.user._id }).populate('destinationId');
    res.json(favorites.map(f => f.destinationId));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/favorites', protect, async (req, res) => {
  const { destinationId } = req.body;
  try {
    const alreadyFav = await Favorite.findOne({ userId: req.user._id, destinationId });
    if (alreadyFav) {
      await Favorite.findByIdAndDelete(alreadyFav._id);
      res.json({ isFavorite: false, message: 'Removed from favorites' });
    } else {
      await Favorite.create({ userId: req.user._id, destinationId });
      res.status(201).json({ isFavorite: true, message: 'Added to favorites' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- ADMIN STATS ROUTE ---
app.get('/api/admin/stats', protect, admin, async (req, res) => {
  try {
    const destsCount = await Destination.countDocuments();
    const reviewsCount = await Review.countDocuments();
    const usersCount = await User.countDocuments();
    const favoritesCount = await Favorite.countDocuments();

    const reviews = await Review.find({});
    const totalRatings = reviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = reviewsCount > 0 ? parseFloat((totalRatings / reviewsCount).toFixed(1)) : 5.0;

    // rating distribution
    const ratingDist = [0, 0, 0, 0, 0];
    reviews.forEach(r => {
      if (r.rating >= 1 && r.rating <= 5) {
        ratingDist[r.rating - 1]++;
      }
    });

    // category counts aggregation
    const categories = await Destination.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } }
    ]);
    const categoryDistribution = {};
    categories.forEach(c => {
      categoryDistribution[c._id] = c.count;
    });

    res.json({
      destinationsCount: destsCount,
      reviewsCount: reviewsCount,
      usersCount: usersCount,
      favoritesCount: favoritesCount,
      avgRating,
      ratingDistribution: ratingDist,
      categoryDistribution
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
