import random
import copy

class AIBot:
    def __init__(self, difficulty="easy"):
        """
        Initialize AI bot with a difficulty level.
        Difficulty levels: "easy", "medium", "hard", "unbeatable"
        """
        self.difficulty = difficulty
        
    def make_move(self, game):
        """
        Make a move based on the current game state and difficulty level.
        Returns (x, y) coordinates for the move.
        """
        if self.difficulty == "easy":
            return self._make_random_move(game)
        elif self.difficulty == "medium":
            # 50% chance of making a smart move, 50% chance of making a random move
            if random.random() < 0.5:
                return self._make_smart_move(game)
            else:
                return self._make_random_move(game)
        elif self.difficulty == "hard":
            # 80% chance of making a smart move, 20% chance of making a random move
            if random.random() < 0.8:
                return self._make_smart_move(game)
            else:
                return self._make_random_move(game)
        elif self.difficulty == "unbeatable":
            return self._make_minimax_move(game)
        else:
            return self._make_random_move(game)
    
    def _make_random_move(self, game):
        """
        Make a random move on an empty cell.
        """
        empty_cells = []
        for x in range(game.size):
            for y in range(game.size):
                if game.board[x][y] is None:
                    empty_cells.append((x, y))
        
        if empty_cells:
            return random.choice(empty_cells)
        return None
    
    def _make_smart_move(self, game):
        """
        Make a smarter move:
        1. Win if possible
        2. Block opponent from winning
        3. Take center if available
        4. Take a corner if available
        5. Take any available edge
        6. Otherwise, make a random move
        """
        # Check if AI can win in the next move
        for x in range(game.size):
            for y in range(game.size):
                if game.board[x][y] is None:
                    game_copy = copy.deepcopy(game)
                    game_copy.board[x][y] = game.current_player
                    game_copy.current_player = game.current_player  # Ensure current player is set correctly
                    if game_copy.check_win():
                        return (x, y)
        
        # Check if opponent can win in the next move and block
        opponent = "O" if game.current_player == "X" else "X"
        for x in range(game.size):
            for y in range(game.size):
                if game.board[x][y] is None:
                    game_copy = copy.deepcopy(game)
                    game_copy.board[x][y] = opponent
                    game_copy.current_player = opponent  # Set current player to opponent
                    if game_copy.check_win():
                        return (x, y)
        
        # Take center if available (for 3x3 grid)
        if game.size == 3 and game.board[1][1] is None:
            return (1, 1)
        
        # Take a corner if available
        corners = [(0, 0), (0, game.size-1), (game.size-1, 0), (game.size-1, game.size-1)]
        random.shuffle(corners)
        for x, y in corners:
            if game.board[x][y] is None:
                return (x, y)
        
        # Take any available edge
        edges = []
        for i in range(game.size):
            edges.extend([(i, 0), (i, game.size-1), (0, i), (game.size-1, i)])
        edges = [e for e in edges if e not in corners]
        random.shuffle(edges)
        for x, y in edges:
            if game.board[x][y] is None:
                return (x, y)
        
        # If all else fails, make a random move
        return self._make_random_move(game)
    
    def _make_minimax_move(self, game):
        """
        Make the optimal move using the minimax algorithm with alpha-beta pruning.
        """
        best_score = float('-inf')
        best_move = None
        
        for x in range(game.size):
            for y in range(game.size):
                if game.board[x][y] is None:
                    game_copy = copy.deepcopy(game)
                    game_copy.board[x][y] = game.current_player
                    
                    # Simulate the move
                    score = self._minimax(game_copy, 0, False, float('-inf'), float('inf'))
                    
                    if score > best_score:
                        best_score = score
                        best_move = (x, y)
        
        return best_move
    
    def _minimax(self, game, depth, is_maximizing, alpha, beta):
        """
        Minimax algorithm with alpha-beta pruning.
        """
        # Check if the game is over
        if game.check_win():
            if is_maximizing:
                return -10 + depth  # Opponent won
            else:
                return 10 - depth  # AI won
        elif game.is_board_full():
            return 0  # Draw
        
        if is_maximizing:
            best_score = float('-inf')
            player = "O" if game.current_player == "X" else "X"
            
            for x in range(game.size):
                for y in range(game.size):
                    if game.board[x][y] is None:
                        game_copy = copy.deepcopy(game)
                        game_copy.board[x][y] = player
                        game_copy.current_player = player
                        
                        score = self._minimax(game_copy, depth + 1, False, alpha, beta)
                        best_score = max(score, best_score)
                        alpha = max(alpha, best_score)
                        
                        if beta <= alpha:
                            break
            
            return best_score
        else:
            best_score = float('inf')
            player = "O" if game.current_player == "X" else "X"
            
            for x in range(game.size):
                for y in range(game.size):
                    if game.board[x][y] is None:
                        game_copy = copy.deepcopy(game)
                        game_copy.board[x][y] = player
                        game_copy.current_player = player
                        
                        score = self._minimax(game_copy, depth + 1, True, alpha, beta)
                        best_score = min(score, best_score)
                        beta = min(beta, best_score)
                        
                        if beta <= alpha:
                            break
            
            return best_score