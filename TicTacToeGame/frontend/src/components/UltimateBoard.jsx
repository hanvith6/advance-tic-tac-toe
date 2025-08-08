import React from 'react';
import '../styles/UltimateBoard.css';

const UltimateBoard = ({ gameState, onCellClick, gameOver }) => {
  const { board, sub_boards, sub_board_winners, active_board } = gameState;

  const handleCellClick = (mainX, mainY, subX, subY) => {
    if (gameOver) return;
    
    // Check if this board is active or if any board can be played
    if (active_board !== null && (active_board[0] !== mainX || active_board[1] !== mainY)) {
      return;
    }
    
    // Check if the sub-board already has a winner
    if (sub_board_winners[mainX][mainY] !== null) {
      return;
    }
    
    // Check if the cell is already taken
    if (sub_boards[mainX][mainY][subX][subY] !== null) {
      return;
    }
    
    onCellClick(mainX, mainY, subX, subY);
  };

  return (
    <div className="ultimate-board">
      {board.map((mainRow, mainRowIndex) => (
        <div key={`main-row-${mainRowIndex}`} className="main-row">
          {mainRow.map((_, mainColIndex) => {
            const isActiveBoard = active_board === null || 
              (active_board[0] === mainRowIndex && active_board[1] === mainColIndex);
            const subBoardWinner = sub_board_winners[mainRowIndex][mainColIndex];
            
            return (
              <div 
                key={`main-cell-${mainRowIndex}-${mainColIndex}`} 
                className={`main-cell ${isActiveBoard && !subBoardWinner ? 'active-board' : ''} ${subBoardWinner ? 'won-board' : ''}`}
              >
                {subBoardWinner ? (
                  <div className={`sub-board-winner ${subBoardWinner}`}>
                    {subBoardWinner === "Draw" ? "Draw" : subBoardWinner}
                  </div>
                ) : (
                  <div className="sub-board">
                    {sub_boards[mainRowIndex][mainColIndex].map((subRow, subRowIndex) => (
                      <div key={`sub-row-${mainRowIndex}-${mainColIndex}-${subRowIndex}`} className="sub-row">
                        {subRow.map((subCell, subColIndex) => (
                          <div 
                            key={`sub-cell-${mainRowIndex}-${mainColIndex}-${subRowIndex}-${subColIndex}`}
                            className={`sub-cell ${subCell || ''}`}
                            onClick={() => handleCellClick(mainRowIndex, mainColIndex, subRowIndex, subColIndex)}
                          >
                            {subCell}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default UltimateBoard;