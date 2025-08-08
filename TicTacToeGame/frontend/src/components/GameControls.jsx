import React from 'react';
import '../styles/GameControls.css';

const GameControls = ({ 
  onNewGame, 
  onShareGame, 
  gameOver, 
  winner, 
  currentPlayer,
  gameSettings,
  onChangeSettings
}) => {
  return (
    <div className="game-controls">
      <div className="game-status">
        {gameOver ? (
          winner ? (
            <h2>Winner: Player {winner}</h2>
          ) : (
            <h2>Game Over: Draw!</h2>
          )
        ) : (
          <h2>Current Player: {currentPlayer}</h2>
        )}
      </div>
      
      <div className="control-buttons">
        <button onClick={onNewGame}>New Game</button>
        <button onClick={onShareGame}>Share Game</button>
      </div>
      
      {!gameOver && gameSettings.mode === 'single_player' && (
        <div className="difficulty-selector">
          <label htmlFor="difficulty">AI Difficulty:</label>
          <select 
            id="difficulty" 
            value={gameSettings.difficulty}
            onChange={(e) => onChangeSettings({ ...gameSettings, difficulty: e.target.value })}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="unbeatable">Unbeatable</option>
          </select>
        </div>
      )}
    </div>
  );
};

export default GameControls;