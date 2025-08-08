class BaseGame:
    def __init__(self, size):
        self.size = size
        self.board = [[None for _ in range(size)] for _ in range(size)]
        self.current_player = "X"
        self.winner = None
        self.game_over = False
        self.moves_history = []

    def make_move(self, x, y):
        """
        Make a move on the board.
        Returns True if the move was valid, False otherwise.
        """
        if self.game_over:
            return False
            
        if x < 0 or x >= self.size or y < 0 or y >= self.size:
            return False
            
        if self.board[x][y] is not None:
            return False
            
        self.board[x][y] = self.current_player
        self.moves_history.append({"x": x, "y": y, "player": self.current_player})
        
        # Check if the game is over
        if self.check_win():
            self.winner = self.current_player
            self.game_over = True
        elif self.is_board_full():
            self.game_over = True
        else:
            self.switch_player()
            
        return True

    def check_win(self):
        """
        Check if the current player has won.
        To be implemented by subclasses.
        """
        raise NotImplementedError("Override in subclass")

    def is_board_full(self):
        """
        Check if the board is full (draw).
        """
        for row in self.board:
            for cell in row:
                if cell is None:
                    return False
        return True

    def switch_player(self):
        """
        Switch the current player.
        """
        self.current_player = "O" if self.current_player == "X" else "X"

    def get_board_state(self):
        """
        Return the current state of the board.
        """
        return {
            "board": self.board,
            "current_player": self.current_player,
            "winner": self.winner,
            "game_over": self.game_over,
            "moves_history": self.moves_history
        }

    def reset(self):
        """
        Reset the game to its initial state.
        """
        self.board = [[None for _ in range(self.size)] for _ in range(self.size)]
        self.current_player = "X"
        self.winner = None
        self.game_over = False
        self.moves_history = []