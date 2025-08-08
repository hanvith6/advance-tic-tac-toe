from .base_game import BaseGame

class Classic3x3Game(BaseGame):
    def __init__(self):
        super().__init__(size=3)
        
    def check_win(self):
        """
        Check if the current player has won in a 3x3 grid.
        Returns True if the current player has won, False otherwise.
        """
        # Check rows
        for row in range(self.size):
            if self.board[row][0] == self.board[row][1] == self.board[row][2] == self.current_player:
                return True
                
        # Check columns
        for col in range(self.size):
            if self.board[0][col] == self.board[1][col] == self.board[2][col] == self.current_player:
                return True
                
        # Check diagonals
        if self.board[0][0] == self.board[1][1] == self.board[2][2] == self.current_player:
            return True
            
        if self.board[0][2] == self.board[1][1] == self.board[2][0] == self.current_player:
            return True
            
        return False