from .base_game import BaseGame
from .classic_3x3 import Classic3x3Game

class UltimateGame(BaseGame):
    """
    Ultimate Tic-Tac-Toe - a 3x3 grid where each cell contains another 3x3 grid.
    Players must play in the small grid corresponding to the last move's position.
    """
    def __init__(self):
        # We're still using a 3x3 grid for the main board
        super().__init__(size=3)
        
        # Initialize 9 sub-boards (each is a 3x3 classic game)
        self.sub_boards = [[Classic3x3Game() for _ in range(3)] for _ in range(3)]
        
        # Track which sub-board is active (None means player can choose any sub-board)
        self.active_board = None
        
        # Track the winner of each sub-board
        self.sub_board_winners = [[None for _ in range(3)] for _ in range(3)]
        
    def make_move(self, main_x, main_y, sub_x, sub_y):
        """
        Make a move on a specific sub-board.
        main_x, main_y: coordinates of the sub-board (0-2)
        sub_x, sub_y: coordinates within the sub-board (0-2)
        """
        if self.game_over:
            return False
            
        # Check if the move is in the active board (if one is specified)
        if self.active_board is not None:
            active_x, active_y = self.active_board
            if main_x != active_x or main_y != active_y:
                return False
                
        # Check if the sub-board already has a winner
        if self.sub_board_winners[main_x][main_y] is not None:
            return False
            
        # Make the move on the sub-board
        sub_board = self.sub_boards[main_x][main_y]
        if not sub_board.make_move(sub_x, sub_y):
            return False
            
        # Record the move in history
        self.moves_history.append({
            "main_x": main_x, 
            "main_y": main_y, 
            "sub_x": sub_x, 
            "sub_y": sub_y, 
            "player": self.current_player
        })
        
        # Check if the sub-board has a winner
        if sub_board.check_win():
            self.sub_board_winners[main_x][main_y] = self.current_player
            
            # Update the main board to reflect the sub-board winner
            self.board[main_x][main_y] = self.current_player
            
            # Check if the main board has a winner
            if self.check_win():
                self.winner = self.current_player
                self.game_over = True
                return True
        elif sub_board.is_board_full():
            # If the sub-board is full with no winner, mark it as a draw
            self.sub_board_winners[main_x][main_y] = "Draw"
            
        # Set the active board for the next move based on the current move's sub-coordinates
        # If that board is already won or full, set active_board to None (player can choose any board)
        next_board_x, next_board_y = sub_x, sub_y
        if self.sub_board_winners[next_board_x][next_board_y] is not None:
            self.active_board = None
        else:
            self.active_board = (next_board_x, next_board_y)
            
        # Check if the entire game is a draw (all sub-boards are won or drawn)
        all_decided = True
        for row in self.sub_board_winners:
            for cell in row:
                if cell is None:
                    all_decided = False
                    break
        
        if all_decided:
            self.game_over = True
            
        # Switch player
        self.switch_player()
        
        return True
        
    def check_win(self):
        """
        Check if the current player has won the main board.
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
        
    def get_board_state(self):
        """
        Return the current state of the board, including sub-boards.
        """
        # Get the basic board state from the parent class
        state = super().get_board_state()
        
        # Add Ultimate Tic-Tac-Toe specific information
        state.update({
            "sub_boards": [
                [board.get_board_state()["board"] for board in row] 
                for row in self.sub_boards
            ],
            "sub_board_winners": self.sub_board_winners,
            "active_board": self.active_board
        })
        
        return state