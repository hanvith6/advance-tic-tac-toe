import React from 'react';
import '../styles/Board.css';

const Board4x4 = ({ board, onCellClick, gameOver }) => {
  return (
    <div className="board board-4x4">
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

export default Board4x4;