import React from 'react';
import '../styles/GridCell.css';

const GridCell = ({ value, onClick, disabled, highlight }) => {
  return (
    <div 
      className={`grid-cell ${value || ''} ${disabled ? 'disabled' : ''} ${highlight ? 'highlight' : ''}`}
      onClick={() => !disabled && !value && onClick()}
    >
      {value}
    </div>
  );
};

export default GridCell;