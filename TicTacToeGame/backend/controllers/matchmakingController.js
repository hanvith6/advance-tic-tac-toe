const { Matchmaking, User, Game } = require('../database/schema');
const { io } = require('../socket');

/**
 * Enter matchmaking queue
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.enterQueue = async (req, res) => {
  try {
    const userId = req.user.id;
    const { game_type, skill_range } = req.body;
    
    // Check if user is already in queue
    const existingRequest = await Matchmaking.findOne({
      user_id: userId,
      status: 'searching'
    });
    
    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You are already in the matchmaking queue'
      });
    }
    
    // Get user's ELO rating
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Create matchmaking request
    const matchmakingRequest = new Matchmaking({
      user_id: userId,
      game_type,
      skill_range,
      elo_rating: user.elo_rating
    });
    
    await matchmakingRequest.save();
    
    // Try to find a match immediately
    await findMatch(matchmakingRequest);
    
    res.status(201).json({
      success: true,
      message: 'Entered matchmaking queue',
      request_id: matchmakingRequest._id
    });
  } catch (error) {
    console.error('Enter queue error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during matchmaking'
    });
  }
};

/**
 * Leave matchmaking queue
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.leaveQueue = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Find and update matchmaking request
    const matchmakingRequest = await Matchmaking.findOneAndUpdate(
      {
        user_id: userId,
        status: 'searching'
      },
      {
        status: 'cancelled'
      },
      { new: true }
    );
    
    if (!matchmakingRequest) {
      return res.status(404).json({
        success: false,
        message: 'No active matchmaking request found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Left matchmaking queue'
    });
  } catch (error) {
    console.error('Leave queue error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during leaving matchmaking'
    });
  }
};

/**
 * Get matchmaking status
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Find matchmaking request
    const matchmakingRequest = await Matchmaking.findOne({
      user_id: userId,
      status: { $in: ['searching', 'matched'] }
    }).populate('matched_with', 'username elo_rating profile_picture');
    
    if (!matchmakingRequest) {
      return res.status(404).json({
        success: false,
        message: 'No active matchmaking request found'
      });
    }
    
    // If matched, include game ID
    let gameId = null;
    if (matchmakingRequest.status === 'matched' && matchmakingRequest.matched_with) {
      const game = await Game.findOne({
        'players.user_id': { $all: [userId, matchmakingRequest.matched_with._id] },
        status: 'active'
      });
      
      if (game) {
        gameId = game._id;
      }
    }
    
    res.status(200).json({
      success: true,
      status: matchmakingRequest.status,
      request_id: matchmakingRequest._id,
      game_type: matchmakingRequest.game_type,
      skill_range: matchmakingRequest.skill_range,
      created_at: matchmakingRequest.created_at,
      wait_time: Math.round((Date.now() - matchmakingRequest.created_at) / 1000),
      matched_with: matchmakingRequest.matched_with,
      matched_at: matchmakingRequest.matched_at,
      game_id: gameId
    });
  } catch (error) {
    console.error('Get status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during getting matchmaking status'
    });
  }
};

/**
 * Find a match for a matchmaking request
 * @param {Object} request - Matchmaking request object
 */
async function findMatch(request) {
  try {
    // Define ELO range based on skill range
    let eloRange;
    switch (request.skill_range) {
      case 'narrow':
        eloRange = 100;
        break;
      case 'medium':
        eloRange = 200;
        break;
      case 'wide':
        eloRange = 300;
        break;
      case 'any':
      default:
        eloRange = 1000;
        break;
    }
    
    // Find potential match
    const potentialMatch = await Matchmaking.findOne({
      _id: { $ne: request._id },
      user_id: { $ne: request.user_id },
      game_type: request.game_type,
      status: 'searching',
      elo_rating: { 
        $gte: request.elo_rating - eloRange,
        $lte: request.elo_rating + eloRange
      }
    }).sort({ created_at: 1 }); // Match with the longest waiting player
    
    if (!potentialMatch) {
      // No match found, will try again later
      return;
    }
    
    // Update both matchmaking requests
    const now = new Date();
    
    await Matchmaking.updateOne(
      { _id: request._id },
      {
        status: 'matched',
        matched_with: potentialMatch.user_id,
        matched_at: now
      }
    );
    
    await Matchmaking.updateOne(
      { _id: potentialMatch._id },
      {
        status: 'matched',
        matched_with: request.user_id,
        matched_at: now
      }
    );
    
    // Create a new game
    const player1 = await User.findById(request.user_id);
    const player2 = await User.findById(potentialMatch.user_id);
    
    // Randomly assign X and O
    const player1Symbol = Math.random() < 0.5 ? 'X' : 'O';
    const player2Symbol = player1Symbol === 'X' ? 'O' : 'X';
    
    const newGame = new Game({
      game_type: request.game_type,
      players: [
        {
          user_id: player1._id,
          symbol: player1Symbol,
          elo_before: player1.elo_rating
        },
        {
          user_id: player2._id,
          symbol: player2Symbol,
          elo_before: player2.elo_rating
        }
      ],
      is_ranked: true
    });
    
    await newGame.save();
    
    // Notify both players via WebSocket
    io.to(player1._id.toString()).emit('matchmaking_update', {
      status: 'matched',
      opponent: {
        id: player2._id,
        username: player2.username,
        elo_rating: player2.elo_rating,
        profile_picture: player2.profile_picture
      },
      game_id: newGame._id,
      your_symbol: player1Symbol
    });
    
    io.to(player2._id.toString()).emit('matchmaking_update', {
      status: 'matched',
      opponent: {
        id: player1._id,
        username: player1.username,
        elo_rating: player1.elo_rating,
        profile_picture: player1.profile_picture
      },
      game_id: newGame._id,
      your_symbol: player2Symbol
    });
    
    console.log(`Matched players: ${player1.username} vs ${player2.username}`);
  } catch (error) {
    console.error('Find match error:', error);
  }
}

// Export the findMatch function for use in scheduled tasks
exports.findMatch = findMatch;