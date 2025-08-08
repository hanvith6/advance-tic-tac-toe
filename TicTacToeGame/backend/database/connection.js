const mongoose = require('mongoose');
require('dotenv').config();

// Get MongoDB URI from environment variables
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tic-tac-toe';

// Connection options
const options = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  autoIndex: true, // Build indexes
  maxPoolSize: 10, // Maintain up to 10 socket connections
  serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
  socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
  family: 4 // Use IPv4, skip trying IPv6
};

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI, options);
    console.log('MongoDB connected successfully');
    
    // Create indexes
    await createIndexes();
    
    return mongoose.connection;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Create indexes for better performance
const createIndexes = async () => {
  try {
    const db = mongoose.connection;
    
    // Users collection indexes
    await db.collection('users').createIndex({ username: 1 }, { unique: true });
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('users').createIndex({ elo_rating: -1 });
    
    // Games collection indexes
    await db.collection('games').createIndex({ 'players.user_id': 1 });
    await db.collection('games').createIndex({ status: 1 });
    await db.collection('games').createIndex({ game_type: 1 });
    await db.collection('games').createIndex({ created_at: -1 });
    
    // Matchmaking collection indexes
    await db.collection('matchmaking').createIndex({ user_id: 1 });
    await db.collection('matchmaking').createIndex({ status: 1 });
    await db.collection('matchmaking').createIndex({ game_type: 1 });
    await db.collection('matchmaking').createIndex({ elo_rating: 1 });
    await db.collection('matchmaking').createIndex(
      { created_at: 1 }, 
      { expireAfterSeconds: 3600 } // TTL index - auto-delete after 1 hour
    );
    
    console.log('Database indexes created successfully');
  } catch (error) {
    console.error('Error creating indexes:', error);
  }
};

// Disconnect from MongoDB
const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    console.log('MongoDB disconnected');
  } catch (error) {
    console.error('Error disconnecting from MongoDB:', error);
  }
};

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected from MongoDB');
});

// Handle application termination
process.on('SIGINT', async () => {
  await disconnectDB();
  process.exit(0);
});

module.exports = {
  connectDB,
  disconnectDB
};