import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Matchmaking.css';

const Matchmaking = () => {
  const navigate = useNavigate();
  const [isSearching, setIsSearching] = useState(false);
  const [searchTime, setSearchTime] = useState(0);
  const [matchSettings, setMatchSettings] = useState({
    game_type: 'classic_3x3',
    skill_range: 'any' // 'narrow', 'medium', 'wide', 'any'
  });
  const [user, setUser] = useState(null);
  const [searchInterval, setSearchIntervalId] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userData = localStorage.getItem('user');
    
    if (!isLoggedIn || !userData) {
      navigate('/login');
      return;
    }
    
    setUser(JSON.parse(userData));
    
    // Clean up interval on unmount
    return () => {
      if (searchInterval) {
        clearInterval(searchInterval);
      }
    };
  }, [navigate, searchInterval]);

  const handleSettingsChange = (e) => {
    const { name, value } = e.target;
    setMatchSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const startSearch = () => {
    setIsSearching(true);
    setSearchTime(0);
    
    // Start timer
    const intervalId = setInterval(() => {
      setSearchTime(prev => prev + 1);
      
      // Simulate finding a match after a random time between 5-15 seconds
      if (Math.random() < 0.1 && searchTime > 5) {
        clearInterval(intervalId);
        // Navigate to a game with a random ID
        const randomGameId = Math.random().toString(36).substring(2, 15);
        navigate(`/game/${randomGameId}`);
      }
    }, 1000);
    
    setSearchIntervalId(intervalId);
  };

  const cancelSearch = () => {
    if (searchInterval) {
      clearInterval(searchInterval);
    }
    setIsSearching(false);
    setSearchTime(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="matchmaking-container">
      <div className="matchmaking-card">
        <h1>Find a Match</h1>
        
        {!isSearching ? (
          <>
            <div className="matchmaking-settings">
              <div className="form-group">
                <label htmlFor="game_type">Game Type</label>
                <select
                  id="game_type"
                  name="game_type"
                  value={matchSettings.game_type}
                  onChange={handleSettingsChange}
                  disabled={isSearching}
                >
                  <option value="classic_3x3">Classic 3x3</option>
                  <option value="grid_4x4">Grid 4x4</option>
                  <option value="misere">Misère</option>
                  <option value="ultimate">Ultimate</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="skill_range">Skill Range</label>
                <select
                  id="skill_range"
                  name="skill_range"
                  value={matchSettings.skill_range}
                  onChange={handleSettingsChange}
                  disabled={isSearching}
                >
                  <option value="narrow">Narrow (±100 ELO)</option>
                  <option value="medium">Medium (±200 ELO)</option>
                  <option value="wide">Wide (±300 ELO)</option>
                  <option value="any">Any Skill Level</option>
                </select>
              </div>
            </div>
            
            <div className="player-info">
              <div className="player-name">
                {user?.username || 'Player'}
              </div>
              <div className="player-rating">
                ELO: {user?.elo_rating || 1000}
              </div>
            </div>
            
            <button 
              className="search-button"
              onClick={startSearch}
            >
              Find Match
            </button>
          </>
        ) : (
          <div className="searching-state">
            <div className="searching-animation">
              <div className="spinner"></div>
            </div>
            
            <h2>Searching for opponent...</h2>
            
            <div className="search-info">
              <div className="search-time">
                Time elapsed: {formatTime(searchTime)}
              </div>
              
              <div className="search-details">
                <div className="search-game-type">
                  Game: {matchSettings.game_type === 'classic_3x3' && 'Classic 3x3'}
                  {matchSettings.game_type === 'grid_4x4' && 'Grid 4x4'}
                  {matchSettings.game_type === 'misere' && 'Misère'}
                  {matchSettings.game_type === 'ultimate' && 'Ultimate'}
                </div>
                
                <div className="search-skill-range">
                  Skill range: {matchSettings.skill_range}
                </div>
              </div>
            </div>
            
            <button 
              className="cancel-button"
              onClick={cancelSearch}
            >
              Cancel Search
            </button>
          </div>
        )}
        
        <div className="matchmaking-footer">
          <button 
            className="back-button"
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default Matchmaking;