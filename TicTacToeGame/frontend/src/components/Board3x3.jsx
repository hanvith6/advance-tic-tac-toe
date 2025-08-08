import React from 'react';
import '../styles/Board.css';

const Board3x3 = ({ board, onCellClick, gameOver }) => {
  return (
    <div className="board board-3x3">
      {board.map((row, rowIndex) => (
        row.map((cell, colIndex) => (
          <div 
            key={`${rowIndex}-${colIndex}`}
            className={`cell ${cell || ''} ${gameOver ? 'disabled' : ''}`}
            onClick={() => !gameOver && !cell && onCellClick(rowIndex, colIndex)}
          >
            {cell}
          </div>
        ))
      ))}
    </div>
  );
};

export default Board3x3;