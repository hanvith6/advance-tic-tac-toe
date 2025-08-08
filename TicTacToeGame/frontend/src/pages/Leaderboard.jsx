import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/Leaderboard.css';

const API_URL = 'http://localhost:8000/api';

const Leaderboard = () => {
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [gameType, setGameType] = useState('global');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [userRank, setUserRank] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      
      let url = `${API_URL}/leaderboard`;
      if (gameType !== 'global') {
        url = `${API_URL}/leaderboard/${gameType}`;
      }
      
      const response = await axios.get(url, {
        headers,
        params: {
          page: currentPage,
          limit: 10
        }
      });
      
      setLeaderboardData(response.data.leaderboard);
      setTotalPages(response.data.pagination.pages);
      setUserRank(response.data.user_rank);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      setError('Failed to load leaderboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [gameType, currentPage]);
  
  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (userData) {
      setCurrentUser(JSON.parse(userData));
    }
    
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const handleGameTypeChange = (e) => {
    setGameType(e.target.value);
    setCurrentPage(1); // Reset to first page when changing game type
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const renderPagination = () => {
    const pages = [];
    
    // Always show first page
    pages.push(
      <button
        key="first"
        onClick={() => handlePageChange(1)}
        disabled={currentPage === 1}
        className={currentPage === 1 ? 'active' : ''}
      >
        1
      </button>
    );
    
    // Show ellipsis if needed
    if (currentPage > 3) {
      pages.push(<span key="ellipsis1">...</span>);
    }
    
    // Show current page and surrounding pages
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      if (i === 1 || i === totalPages) continue; // Skip first and last page as they're always shown
      
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={currentPage === i ? 'active' : ''}
        >
          {i}
        </button>
      );
    }
    
    // Show ellipsis if needed
    if (currentPage < totalPages - 2) {
      pages.push(<span key="ellipsis2">...</span>);
    }
    
    // Always show last page if there's more than one page
    if (totalPages > 1) {
      pages.push(
        <button
          key="last"
          onClick={() => handlePageChange(totalPages)}
          disabled={currentPage === totalPages}
          className={currentPage === totalPages ? 'active' : ''}
        >
          {totalPages}
        </button>
      );
    }
    
    return pages;
  };

  const formatWinRate = (winRate) => {
    return winRate ? `${Math.round(winRate)}%` : 'N/A';
  };

  return (
    <div className="leaderboard-container">
      <h1>Leaderboard</h1>
      
      <div className="leaderboard-controls">
        <div className="game-type-selector">
          <label htmlFor="game-type">Game Type:</label>
          <select
            id="game-type"
            value={gameType}
            onChange={handleGameTypeChange}
          >
            <option value="global">Global (All Games)</option>
            <option value="classic_3x3">Classic 3x3</option>
            <option value="grid_4x4">Grid 4x4</option>
            <option value="misere">Misère</option>
            <option value="ultimate">Ultimate</option>
          </select>
        </div>
        
        {currentUser && userRank && (
          <div className="user-rank">
            Your Rank: <span className="rank-number">#{userRank}</span>
          </div>
        )}
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      {loading ? (
        <div className="loading">Loading leaderboard data...</div>
      ) : (
        <>
          <div className="leaderboard-table">
            <div className="leaderboard-header">
              <div className="rank-column">Rank</div>
              <div className="player-column">Player</div>
              <div className="rating-column">Rating</div>
              <div className="games-column">Games</div>
              <div className="winrate-column">Win Rate</div>
            </div>
            
            {leaderboardData.length > 0 ? (
              <div className="leaderboard-body">
                {leaderboardData.map((player, index) => {
                  const rank = (currentPage - 1) * 10 + index + 1;
                  const isCurrentUser = currentUser && 
                    (player.id === currentUser.id || player.user_id === currentUser.id);
                  
                  return (
                    <div 
                      key={player.id || player.user_id || index}
                      className={`leaderboard-row ${isCurrentUser ? 'current-user' : ''}`}
                    >
                      <div className="rank-column">
                        {rank <= 3 ? (
                          <span className={`top-rank rank-${rank}`}>
                            {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
                          </span>
                        ) : (
                          `#${rank}`
                        )}
                      </div>
                      <div className="player-column">
                        <div className="player-info">
                          <div className="player-avatar">
                            {player.profile_picture ? (
                              <img src={player.profile_picture} alt={player.username} />
                            ) : (
                              <div className="avatar-placeholder">
                                {player.username.charAt(0).toUpperCase()}
                              </div>
                            )}
                          </div>
                          <div className="player-name">
                            {player.username}
                            {isCurrentUser && <span className="you-label">(You)</span>}
                          </div>
                        </div>
                      </div>
                      <div className="rating-column">
                        {player.elo_rating}
                      </div>
                      <div className="games-column">
                        {player.stats?.games_played || player.games_played || 0}
                      </div>
                      <div className="winrate-column">
                        {formatWinRate(player.stats?.win_rate || player.win_rate)}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="no-data">No players found</div>
            )}
          </div>
          
          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="page-nav"
              >
                &lt; Prev
              </button>
              
              <div className="page-numbers">
                {renderPagination()}
              </div>
              
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="page-nav"
              >
                Next &gt;
              </button>
            </div>
          )}
        </>
      )}
      
      <div className="leaderboard-footer">
        <Link to="/" className="back-button">Back to Home</Link>
      </div>
    </div>
  );
};

export default Leaderboard;