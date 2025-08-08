import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/Home.css';

const API_URL = 'http://localhost:8000';

const Home = () => {
  const navigate = useNavigate();
  const [gameSettings, setGameSettings] = useState({
    game_type: 'classic_3x3',
    mode: 'single_player',
    difficulty: 'easy',
    player_symbol: 'X'  // Default player symbol (X or O)
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSettingsChange = (e) => {
    const { name, value } = e.target;
    setGameSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const startGame = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post(`${API_URL}/games`, gameSettings);
      const gameId = response.data.game_id;
      navigate(`/game/${gameId}`);
    } catch (err) {
      console.error('Error starting game:', err);
      setError('Failed to start game. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-container">
      <h1>Welcome to Tic-Tac-Toe!</h1>
      
      <div className="game-options">
        <h2>Game Options</h2>
        
        <div className="option-group">
          <label htmlFor="game_type">Game Type:</label>
          <select 
            id="game_type" 
            name="game_type"
            value={gameSettings.game_type}
            onChange={handleSettingsChange}
          >
            <option value="classic_3x3">Classic 3x3</option>
            <option value="grid_4x4">Grid 4x4</option>
            <option value="misere">Misère (Reverse)</option>
            <option value="ultimate">Ultimate Tic-Tac-Toe</option>
          </select>
        </div>
        
        <div className="option-group">
          <label htmlFor="mode">Game Mode:</label>
          <select 
            id="mode" 
            name="mode"
            value={gameSettings.mode}
            onChange={handleSettingsChange}
          >
            <option value="single_player">Single Player (vs AI)</option>
            <option value="multiplayer">Multiplayer (Local)</option>
            {/* Online multiplayer will be added later */}
          </select>
        </div>
        
        {gameSettings.mode === 'single_player' && (
          <>
            <div className="option-group">
              <label htmlFor="difficulty">AI Difficulty:</label>
              <select 
                id="difficulty" 
                name="difficulty"
                value={gameSettings.difficulty}
                onChange={handleSettingsChange}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
                <option value="unbeatable">Unbeatable</option>
              </select>
            </div>
            
            <div className="option-group">
              <label>Play as:</label>
              <div className="symbol-selector">
                <button 
                  type="button"
                  className={`symbol-button ${gameSettings.player_symbol === 'X' ? 'selected' : ''}`}
                  onClick={() => setGameSettings({...gameSettings, player_symbol: 'X'})}
                >
                  X <span className="symbol-note">(First Move)</span>
                </button>
                <button 
                  type="button"
                  className={`symbol-button ${gameSettings.player_symbol === 'O' ? 'selected' : ''}`}
                  onClick={() => setGameSettings({...gameSettings, player_symbol: 'O'})}
                >
                  O <span className="symbol-note">(AI goes first)</span>
                </button>
              </div>
            </div>
          </>
        )}
        
        {error && <p className="error-message">{error}</p>}
        
        <button 
          className="start-game-btn"
          onClick={startGame}
          disabled={loading}
        >
          {loading ? 'Starting...' : 'Start Game'}
        </button>
      </div>
      
      <div className="game-info">
        <h2>How to Play</h2>
        <p>
          Tic-Tac-Toe is a classic two-player game played on a 3x3 grid. 
          Players take turns marking a square with their symbol (X or O) 
          in an attempt to get three of their symbols in a row—horizontally, 
          vertically, or diagonally.
        </p>
        <p>
          The game ends when one player wins or if all squares are filled 
          without a winner, resulting in a draw.
        </p>
      </div>
    </div>
  );
};

export default Home;