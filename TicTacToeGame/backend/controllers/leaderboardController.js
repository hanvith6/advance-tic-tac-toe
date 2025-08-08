const { User, Game } = require('../database/schema');

/**
 * Get global leaderboard
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getGlobalLeaderboard = async (req, res) => {
  try {
    const { limit = 20, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get top players by ELO rating
    const topPlayers = await User.find({
      'stats.games_played': { $gt: 0 } // Only include players who have played games
    })
    .sort({ elo_rating: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .select('username elo_rating profile_picture stats');
    
    // Get total count for pagination
    const totalPlayers = await User.countDocuments({
      'stats.games_played': { $gt: 0 }
    });
    
    // Get current user's rank if authenticated
    let userRank = null;
    if (req.user) {
      const higherRankedPlayers = await User.countDocuments({
        elo_rating: { $gt: req.user.elo_rating },
        'stats.games_played': { $gt: 0 }
      });
      
      userRank = higherRankedPlayers + 1;
    }
    
    res.status(200).json({
      success: true,
      leaderboard: topPlayers,
      pagination: {
        total: totalPlayers,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalPlayers / parseInt(limit))
      },
      user_rank: userRank
    });
  } catch (error) {
    console.error('Get global leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during getting leaderboard'
    });
  }
};

/**
 * Get leaderboard for specific game type
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getGameTypeLeaderboard = async (req, res) => {
  try {
    const { gameType } = req.params;
    const { limit = 20, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Validate game type
    const validGameTypes = ['classic_3x3', 'grid_4x4', 'misere', 'ultimate'];
    if (!validGameTypes.includes(gameType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid game type'
      });
    }
    
    // Aggregate to get players with their performance in this game type
    const pipeline = [
      // Match games of this type
      { $match: { game_type: gameType, status: 'completed', is_ranked: true } },
      
      // Unwind players array
      { $unwind: '$players' },
      
      // Group by player
      { $group: {
        _id: '$players.user_id',
        games_played: { $sum: 1 },
        games_won: { 
          $sum: { 
            $cond: [{ $eq: ['$winner', '$players.user_id'] }, 1, 0] 
          } 
        },
        elo_change: { 
          $sum: { 
            $subtract: ['$players.elo_after', '$players.elo_before'] 
          } 
        }
      }},
      
      // Only include players with at least 5 games
      { $match: { games_played: { $gte: 5 } } },
      
      // Calculate win rate
      { $addFields: {
        win_rate: { 
          $multiply: [
            { $divide: ['$games_won', '$games_played'] },
            100
          ]
        }
      }},
      
      // Sort by win rate
      { $sort: { win_rate: -1 } },
      
      // Pagination
      { $skip: skip },
      { $limit: parseInt(limit) },
      
      // Lookup user details
      { $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user'
      }},
      
      // Unwind user array
      { $unwind: '$user' },
      
      // Project final fields
      { $project: {
        _id: 0,
        user_id: '$_id',
        username: '$user.username',
        profile_picture: '$user.profile_picture',
        elo_rating: '$user.elo_rating',
        games_played: 1,
        games_won: 1,
        win_rate: 1,
        elo_change: 1
      }}
    ];
    
    const leaderboard = await Game.aggregate(pipeline);
    
    // Get total count for pagination
    const countPipeline = [
      { $match: { game_type: gameType, status: 'completed', is_ranked: true } },
      { $unwind: '$players' },
      { $group: {
        _id: '$players.user_id',
        games_played: { $sum: 1 }
      }},
      { $match: { games_played: { $gte: 5 } } },
      { $count: 'total' }
    ];
    
    const countResult = await Game.aggregate(countPipeline);
    const totalPlayers = countResult.length > 0 ? countResult[0].total : 0;
    
    // Get current user's rank if authenticated
    let userRank = null;
    if (req.user) {
      const userStats = await Game.aggregate([
        { $match: { 
          game_type: gameType, 
          status: 'completed', 
          is_ranked: true,
          'players.user_id': req.user.id
        }},
        { $unwind: '$players' },
        { $match: { 'players.user_id': req.user.id } },
        { $group: {
          _id: null,
          games_played: { $sum: 1 },
          games_won: { 
            $sum: { 
              $cond: [{ $eq: ['$winner', req.user.id] }, 1, 0] 
            } 
          }
        }}
      ]);
      
      if (userStats.length > 0 && userStats[0].games_played >= 5) {
        const userWinRate = (userStats[0].games_won / userStats[0].games_played) * 100;
        
        const higherRankedPlayers = await Game.aggregate([
          { $match: { game_type: gameType, status: 'completed', is_ranked: true } },
          { $unwind: '$players' },
          { $group: {
            _id: '$players.user_id',
            games_played: { $sum: 1 },
            games_won: { 
              $sum: { 
                $cond: [{ $eq: ['$winner', '$players.user_id'] }, 1, 0] 
              } 
            }
          }},
          { $match: { games_played: { $gte: 5 } } },
          { $addFields: {
            win_rate: { 
              $multiply: [
                { $divide: ['$games_won', '$games_played'] },
                100
              ]
            }
          }},
          { $match: { win_rate: { $gt: userWinRate } } },
          { $count: 'count' }
        ]);
        
        userRank = higherRankedPlayers.length > 0 ? higherRankedPlayers[0].count + 1 : 1;
      }
    }
    
    res.status(200).json({
      success: true,
      game_type: gameType,
      leaderboard,
      pagination: {
        total: totalPlayers,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalPlayers / parseInt(limit))
      },
      user_rank: userRank
    });
  } catch (error) {
    console.error('Get game type leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during getting leaderboard'
    });
  }
};

/**
 * Get user's stats
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getUserStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get user's basic stats
    const user = await User.findById(userId)
      .select('username email profile_picture elo_rating stats');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Get stats by game type
    const gameTypeStats = await Game.aggregate([
      { $match: { 
        'players.user_id': userId, 
        status: 'completed' 
      }},
      { $unwind: '$players' },
      { $match: { 'players.user_id': userId } },
      { $group: {
        _id: '$game_type',
        games_played: { $sum: 1 },
        games_won: { 
          $sum: { 
            $cond: [{ $eq: ['$winner', userId] }, 1, 0] 
          } 
        },
        games_lost: { 
          $sum: { 
            $cond: [
              { $and: [
                { $ne: ['$winner', null] },
                { $ne: ['$winner', userId] }
              ]},
              1, 
              0
            ] 
          } 
        },
        games_drawn: { 
          $sum: { 
            $cond: [{ $eq: ['$winner', null] }, 1, 0] 
          } 
        },
        elo_change: { 
          $sum: { 
            $subtract: ['$players.elo_after', '$players.elo_before'] 
          } 
        }
      }},
      { $addFields: {
        win_rate: { 
          $multiply: [
            { $divide: ['$games_won', '$games_played'] },
            100
          ]
        }
      }}
    ]);
    
    // Get recent games
    const recentGames = await Game.find({
      'players.user_id': userId,
      status: 'completed'
    })
    .sort({ completed_at: -1 })
    .limit(10)
    .populate('players.user_id', 'username profile_picture')
    .populate('winner', 'username');
    
    // Format recent games
    const formattedRecentGames = recentGames.map(game => {
      const playerIndex = game.players.findIndex(p => p.user_id._id.toString() === userId);
      const opponentIndex = playerIndex === 0 ? 1 : 0;
      const opponent = game.players[opponentIndex]?.user_id;
      
      let result;
      if (!game.winner) {
        result = 'draw';
      } else if (game.winner.toString() === userId) {
        result = 'win';
      } else {
        result = 'loss';
      }
      
      return {
        id: game._id,
        game_type: game.game_type,
        date: game.completed_at,
        opponent: opponent ? {
          id: opponent._id,
          username: opponent.username,
          profile_picture: opponent.profile_picture
        } : { username: 'AI' },
        result,
        elo_change: game.players[playerIndex].elo_after - game.players[playerIndex].elo_before
      };
    });
    
    // Get rank
    const globalRank = await User.countDocuments({
      elo_rating: { $gt: user.elo_rating },
      'stats.games_played': { $gt: 0 }
    }) + 1;
    
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        profile_picture: user.profile_picture,
        elo_rating: user.elo_rating,
        global_rank: globalRank,
        stats: user.stats
      },
      game_type_stats: gameTypeStats,
      recent_games: formattedRecentGames
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during getting user stats'
    });
  }
};