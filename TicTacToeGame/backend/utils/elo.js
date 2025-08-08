/**
 * ELO Rating System for Tic-Tac-Toe Game
 * 
 * This module handles the calculation of ELO ratings for players
 * based on game outcomes.
 */

/**
 * Calculate the expected score for a player
 * @param {Number} playerRating - The player's current rating
 * @param {Number} opponentRating - The opponent's current rating
 * @returns {Number} - Expected score between 0 and 1
 */
function calculateExpectedScore(playerRating, opponentRating) {
  return 1 / (1 + Math.pow(10, (opponentRating - playerRating) / 400));
}

/**
 * Calculate the K-factor based on player's experience
 * @param {Number} gamesPlayed - Number of games the player has played
 * @param {Number} currentRating - Player's current rating
 * @returns {Number} - K-factor to use in rating calculation
 */
function getKFactor(gamesPlayed, currentRating) {
  // Higher K-factor for new players (more volatile ratings)
  if (gamesPlayed < 30) {
    return 32;
  }
  
  // Medium K-factor for established players
  if (gamesPlayed < 100) {
    return 24;
  }
  
  // Lower K-factor for experienced players
  if (currentRating < 2000) {
    return 16;
  }
  
  // Lowest K-factor for high-rated players
  return 12;
}

/**
 * Calculate new ratings for both players after a game
 * @param {Object} player1 - First player object with rating and games_played
 * @param {Object} player2 - Second player object with rating and games_played
 * @param {Number} outcome - 1 if player1 won, 0.5 for draw, 0 if player2 won
 * @returns {Object} - New ratings for both players
 */
function calculateNewRatings(player1, player2, outcome) {
  const p1ExpectedScore = calculateExpectedScore(player1.elo_rating, player2.elo_rating);
  const p2ExpectedScore = calculateExpectedScore(player2.elo_rating, player1.elo_rating);
  
  const p1KFactor = getKFactor(player1.stats.games_played, player1.elo_rating);
  const p2KFactor = getKFactor(player2.stats.games_played, player2.elo_rating);
  
  // Calculate rating changes
  const p1NewRating = Math.round(player1.elo_rating + p1KFactor * (outcome - p1ExpectedScore));
  const p2NewRating = Math.round(player2.elo_rating + p2KFactor * ((1 - outcome) - p2ExpectedScore));
  
  // Ensure ratings don't go below minimum
  const minRating = 100;
  const p1FinalRating = Math.max(p1NewRating, minRating);
  const p2FinalRating = Math.max(p2NewRating, minRating);
  
  return {
    player1: p1FinalRating,
    player2: p2FinalRating,
    player1Change: p1FinalRating - player1.elo_rating,
    player2Change: p2FinalRating - player2.elo_rating
  };
}

/**
 * Update player stats based on game outcome
 * @param {Object} player - Player object with stats
 * @param {String} result - 'win', 'loss', or 'draw'
 * @returns {Object} - Updated player stats
 */
function updatePlayerStats(player, result) {
  const stats = { ...player.stats };
  
  stats.games_played += 1;
  
  if (result === 'win') {
    stats.games_won += 1;
  } else if (result === 'loss') {
    stats.games_lost += 1;
  } else if (result === 'draw') {
    stats.games_drawn += 1;
  }
  
  stats.win_rate = stats.games_played > 0 
    ? (stats.games_won / stats.games_played) * 100 
    : 0;
  
  return stats;
}

module.exports = {
  calculateExpectedScore,
  getKFactor,
  calculateNewRatings,
  updatePlayerStats
};