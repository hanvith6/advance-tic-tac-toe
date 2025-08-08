from .base_game import BaseGame

class Grid4x4Game(BaseGame):
    def __init__(self):
        super().__init__(size=4)
        
    def check_win(self):
        """
        Check if the current player has won in a 4x4 grid.
        Win condition: 4 in a row horizontally, vertically, or diagonally.
        Returns True if the current player has won, False otherwise.
        """
        # Check rows
        for row in range(self.size):
            if all(self.board[row][col] == self.current_player for col in range(self.size)):
                return True
                
        # Check columns
        for col in range(self.size):
            if all(self.board[row][col] == self.current_player for row in range(self.size)):
                return True
                
        # Check main diagonal (top-left to bottom-right)
        if all(self.board[i][i] == self.current_player for i in range(self.size)):
            return True
            
        # Check other diagonal (top-right to bottom-left)
        if all(self.board[i][self.size - 1 - i] == self.current_player for i in range(self.size)):
            return True
            
        return False