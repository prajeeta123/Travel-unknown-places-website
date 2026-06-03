const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// --- USER SCHEMA ---
const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters']
  },
  profileImage: {
    type: String,
    default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80'
  },
  bio: {
    type: String,
    default: 'Newly joined explorer ready to discover the world\'s secrets.'
  },
  interests: [{
    type: String
  }],
  isAdmin: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving to DB
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};


// --- DESTINATION SCHEMA ---
const DestinationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  country: {
    type: String,
    required: [true, 'Country is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Waterfalls', 'Beaches', 'Mountains', 'Forests', 'Villages', 'Lakes', 'Caves', 'Desert Gems']
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  history: {
    type: String,
    default: ''
  },
  travelTips: {
    type: String,
    default: ''
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  bestSeason: {
    type: String,
    enum: ['Spring', 'Summer', 'Autumn', 'Winter'],
    default: 'Summer'
  },
  budget: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  latitude: {
    type: Number,
    required: [true, 'Latitude is required']
  },
  longitude: {
    type: Number,
    required: [true, 'Longitude is required']
  },
  images: [{
    type: String
  }],
  rating: {
    type: Number,
    default: 5.0
  },
  duration: {
    type: String,
    default: '1 Day'
  },
  nearbyAttractions: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});


// --- REVIEW SCHEMA ---
const ReviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  destinationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Destination',
    required: true
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: [true, 'Comment is required']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});


// --- FAVORITE SCHEMA ---
const FavoriteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  destinationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Destination',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Export models
const User = mongoose.model('User', UserSchema);
const Destination = mongoose.model('Destination', DestinationSchema);
const Review = mongoose.model('Review', ReviewSchema);
const Favorite = mongoose.model('Favorite', FavoriteSchema);

module.exports = { User, Destination, Review, Favorite };
