// MongoDB Schema Definitions for Tic-Tac-Toe Game

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Schema = mongoose.Schema;

// User Schema
const UserSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 20
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: function() {
      return this.auth_provider === 'local';
    }
  },
  profile_picture: {
    type: String,
    default: '/images/default-avatar.png'
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  last_login: {
    type: Date,
    default: Date.now
  },
  elo_rating: {
    type: Number,
    default: 1000
  },
  auth_provider: {
    type: String,
    enum: ['local', 'google', 'github'],
    default: 'local'
  },
  auth_provider_id: {
    type: String
  },
  stats: {
    games_played: {
      type: Number,
      default: 0
    },
    games_won: {
      type: Number,
      default: 0
    },
    games_lost: {
      type: Number,
      default: 0
    },
    games_drawn: {
      type: Number,
      default: 0
    },
    win_rate: {
      type: Number,
      default: 0
    }
  }
});

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (this.auth_provider === 'local' && this.isModified('password')) {
    try {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
      next();
    } catch (error) {
      next(error);
    }
  } else {
    next();
  }
});

// Method to compare passwords
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Calculate win rate before saving
UserSchema.pre('save', function(next) {
  if (this.stats.games_played > 0) {
    this.stats.win_rate = (this.stats.games_won / this.stats.games_played) * 100;
  }
  next();
});

// Game Schema
const GameSchema = new Schema({
  game_type: {
    type: String,
    enum: ['classic_3x3', 'grid_4x4', 'misere', 'ultimate'],
    required: true
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  completed_at: {
    type: Date
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'abandoned'],
    default: 'active'
  },
  winner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  players: [{
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    symbol: {
      type: String,
      enum: ['X', 'O'],
      required: true
    },
    elo_before: {
      type: Number
    },
    elo_after: {
      type: Number
    }
  }],
  moves: [{
    player: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    position: {
      x: {
        type: Number,
        required: true
      },
      y: {
        type: Number,
        required: true
      }
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  final_board: {
    type: Schema.Types.Mixed
  },
  is_ranked: {
    type: Boolean,
    default: true
  }
});

// Matchmaking Schema
const MatchmakingSchema = new Schema({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  game_type: {
    type: String,
    enum: ['classic_3x3', 'grid_4x4', 'misere', 'ultimate'],
    required: true
  },
  skill_range: {
    type: String,
    enum: ['narrow', 'medium', 'wide', 'any'],
    default: 'medium'
  },
  elo_rating: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['searching', 'matched', 'cancelled'],
    default: 'searching'
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  matched_with: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  matched_at: {
    type: Date
  }
});

// Create TTL index to automatically remove old matchmaking requests
MatchmakingSchema.index({ created_at: 1 }, { expireAfterSeconds: 3600 }); // 1 hour

// Create models
const User = mongoose.model('User', UserSchema);
const Game = mongoose.model('Game', GameSchema);
const Matchmaking = mongoose.model('Matchmaking', MatchmakingSchema);

module.exports = {
  User,
  Game,
  Matchmaking
};