import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Board3x3 from '../components/Board3x3';
import GameControls from '../components/GameControls';
import '../styles/GameRoom.css';

const API_URL = 'http://localhost:8000';

// Sound effects
const moveSound = new Audio('/sounds/move.mp3');
const winSound = new Audio('/sounds/win.mp3');
const drawSound = new Audio('/sounds/draw.mp3');
const popSound = new Audio('/sounds/pop.mp3');

// Preload sounds
moveSound.load();
winSound.load();
drawSound.load();
popSound.load();

// Handle sound errors gracefully
const handleSoundError = (sound) => {
  try {
    // Reset the sound to the beginning
    sound.currentTime = 0;
    sound.play().catch(e => {
      console.log('Sound playback failed:', e);
    });
  } catch (error) {
    console.log('Sound playback error:', error);
  }
};

const GameRoom = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  
  const [gameState, setGameState] = useState(null);
  const [gameSettings, setGameSettings] = useState({
    game_type: 'classic_3x3',
    mode: 'single_player',
    difficulty: 'easy',
    player_symbol: 'X'
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showWinAnimation, setShowWinAnimation] = useState(false);
  const [winningPlayer, setWinningPlayer] = useState(null);
  const [confetti, setConfetti] = useState(false);
  
  // Function to fetch game state
  const fetchGameState = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/games/${gameId}`);
      setGameState(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching game state:', err);
      setError('Failed to load game. Please try again.');
      setLoading(false);
    }
  }, [gameId]);
  
  // Initial load
  useEffect(() => {
    fetchGameState();
  }, [fetchGameState]);
  
  // Handle cell click
  const handleCellClick = async (x, y) => {
    if (!gameState || gameState.game_over || gameState.board[x][y] !== null) {
      return;
    }
    
    try {
      // Play pop sound when cell is clicked
      if (soundEnabled) {
        handleSoundError(popSound);
      }
      
      const response = await axios.post(`${API_URL}/games/${gameId}/move`, { x, y });
      setGameState(response.data);
      
      // Play sound effects
      if (soundEnabled) {
        if (response.data.game_over) {
          if (response.data.winner) {
            handleSoundError(winSound);
            // Show win animation
            setWinningPlayer(response.data.winner);
            setShowWinAnimation(true);
            setConfetti(true);
            
            // Hide animation after 5 seconds
            setTimeout(() => {
              setShowWinAnimation(false);
              setConfetti(false);
            }, 5000);
          } else {
            handleSoundError(drawSound);
          }
        } else {
          handleSoundError(moveSound);
        }
      }
    } catch (err) {
      console.error('Error making move:', err);
      setError('Failed to make move. Please try again.');
    }
  };
  
  // Start a new game
  const handleNewGame = async () => {
    setLoading(true);
    
    try {
      const response = await axios.post(`${API_URL}/games`, gameSettings);
      const newGameId = response.data.game_id;
      navigate(`/game/${newGameId}`);
    } catch (err) {
      console.error('Error starting new game:', err);
      setError('Failed to start new game. Please try again.');
      setLoading(false);
    }
  };
  
  // Share game link
  const handleShareGame = () => {
    const gameUrl = window.location.href;
    
    if (navigator.share) {
      navigator.share({
        title: 'Play Tic-Tac-Toe with me!',
        text: 'Join me for a game of Tic-Tac-Toe!',
        url: gameUrl,
      });
    } else {
      navigator.clipboard.writeText(gameUrl)
        .then(() => {
          alert('Game link copied to clipboard!');
        })
        .catch(err => {
          console.error('Failed to copy link:', err);
          alert('Failed to copy link. Please copy it manually: ' + gameUrl);
        });
    }
  };
  
  // Toggle sound
  const toggleSound = () => {
    setSoundEnabled(!soundEnabled);
  };
  
  // Handle settings change
  const handleSettingsChange = (newSettings) => {
    setGameSettings(newSettings);
  };
  
  if (loading) {
    return <div className="loading">Loading game...</div>;
  }
  
  if (error) {
    return (
      <div className="error-container">
        <p className="error-message">{error}</p>
        <button onClick={() => navigate('/')}>Back to Home</button>
      </div>
    );
  }
  
  if (!gameState) {
    return <div className="error-container">Game not found</div>;
  }
  
  return (
    <div className="game-room">
      {/* Win Animation */}
      {showWinAnimation && (
        <div className="win-animation">
          <div className="win-message">
            <h2>Player {winningPlayer} Wins!</h2>
            <div className="trophy-animation">🏆</div>
          </div>
        </div>
      )}
      
      {/* Confetti Effect */}
      {confetti && (
        <div className="confetti-container">
          {[...Array(50)].map((_, i) => (
            <div 
              key={i} 
              className="confetti"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                backgroundColor: `hsl(${Math.random() * 360}, 100%, 50%)`
              }}
            ></div>
          ))}
        </div>
      )}
      
      <div className="game-container">
        <div className="sound-control">
          <button 
            className="sound-toggle" 
            onClick={toggleSound}
            aria-label={soundEnabled ? "Mute Sound" : "Enable Sound"}
          >
            {soundEnabled ? '🔊' : '🔇'}
          </button>
        </div>
        
        <div className="current-player-indicator">
          Current Player: <span className={`player-symbol ${gameState.current_player}`}>{gameState.current_player}</span>
          {gameState.game_over && gameState.winner && (
            <div className="winner-indicator">
              Winner: <span className={`player-symbol ${gameState.winner}`}>{gameState.winner}</span>
            </div>
          )}
          {gameState.game_over && !gameState.winner && (
            <div className="draw-indicator">Game ended in a draw!</div>
          )}
        </div>
        
        <Board3x3 
          board={gameState.board}
          onCellClick={handleCellClick}
          gameOver={gameState.game_over}
        />
        
        <GameControls 
          onNewGame={handleNewGame}
          onShareGame={handleShareGame}
          gameOver={gameState.game_over}
          winner={gameState.winner}
          currentPlayer={gameState.current_player}
          gameSettings={gameSettings}
          onChangeSettings={handleSettingsChange}
        />
      </div>
      
      <div className="game-history">
        <h3>Move History</h3>
        <ul className="moves-list">
          {gameState.moves_history.map((move, index) => (
            <li key={index}>
              Move {index + 1}: Player <span className={`player-symbol-small ${move.player}`}>{move.player}</span> at ({move.x}, {move.y})
            </li>
          ))}
        </ul>
      </div>
      
      <div className="home-button-container">
        <button 
          className="home-button"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default GameRoom;