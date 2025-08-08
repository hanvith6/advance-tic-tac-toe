from .classic_3x3 import Classic3x3Game

class MisereGame(Classic3x3Game):
    """
    Misère Tic-Tac-Toe - a variant where the player who creates a line of three loses.
    """
    def __init__(self):
        super().__init__()
        
    def check_win(self):
        """
        In Misère Tic-Tac-Toe, creating a line of three means you lose.
        So we invert the win condition from the classic game.
        """
        # Use the parent class's check_win method, but invert the result
        # If a player would win in classic mode, they lose in Misère mode
        classic_win = super().check_win()
        
        # If the board is full and no one has three in a row, the game is a draw
        if self.is_board_full() and not classic_win:
            return False
            
        # Return the inverted result - a "win" in classic is a "loss" in Misère
        return classic_win