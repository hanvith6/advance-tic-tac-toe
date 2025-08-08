from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional, Union
import json
import uuid

from game_logic.classic_3x3 import Classic3x3Game
from game_logic.grid_4x4 import Grid4x4Game
from game_logic.misere import MisereGame
from game_logic.ultimate import UltimateGame
from game_logic.ai_bot import AIBot

app = FastAPI(title="Tic-Tac-Toe API")

# Add CORS middleware to allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store active games
active_games = {}

# Store active WebSocket connections
active_connections = {}

# Models
class MoveRequest(BaseModel):
    x: int
    y: int

class GameSettings(BaseModel):
    game_type: str = "classic_3x3"
    mode: str = "single_player"  # "single_player" or "multiplayer"
    difficulty: Optional[str] = "easy"  # "easy", "medium", "hard", "unbeatable"
    player_symbol: Optional[str] = "X"  # "X" or "O"

class GameResponse(BaseModel):
    game_id: str
    board: List[List[Optional[str]]]
    current_player: str
    winner: Optional[str]
    game_over: bool
    moves_history: List[Dict]

# Routes
@app.get("/")
async def root():
    return {"message": "Welcome to Tic-Tac-Toe API"}

@app.post("/games", response_model=GameResponse)
async def create_game(settings: GameSettings):
    game_id = str(uuid.uuid4())
    
    if settings.game_type == "classic_3x3":
        game = Classic3x3Game()
    elif settings.game_type == "grid_4x4":
        game = Grid4x4Game()
    elif settings.game_type == "misere":
        game = MisereGame()
    elif settings.game_type == "ultimate":
        game = UltimateGame()
    else:
        raise HTTPException(status_code=400, detail=f"Game type '{settings.game_type}' not supported")
    
    # If player chose 'O' in single player mode, make AI's first move
    ai_first_move = None
    if settings.mode == "single_player" and settings.player_symbol == "O":
        # AI goes first (as X)
        ai_bot = AIBot(difficulty=settings.difficulty)
        ai_first_move = ai_bot.make_move(game)
        if ai_first_move:
            game.make_move(ai_first_move[0], ai_first_move[1])
    
    active_games[game_id] = {
        "game": game,
        "settings": settings.dict(),
        "ai_bot": AIBot(difficulty=settings.difficulty) if settings.mode == "single_player" else None
    }
    
    return {
        "game_id": game_id,
        **game.get_board_state()
    }

@app.get("/games/{game_id}", response_model=GameResponse)
async def get_game(game_id: str):
    if game_id not in active_games:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = active_games[game_id]["game"]
    
    return {
        "game_id": game_id,
        **game.get_board_state()
    }

@app.post("/games/{game_id}/move", response_model=GameResponse)
async def make_move(game_id: str, move: MoveRequest):
    if game_id not in active_games:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game_data = active_games[game_id]
    game = game_data["game"]
    
    # Make player move
    if not game.make_move(move.x, move.y):
        raise HTTPException(status_code=400, detail="Invalid move")
    
    # If single player mode and game not over, make AI move
    if game_data["settings"]["mode"] == "single_player" and not game.game_over:
        ai_bot = game_data["ai_bot"]
        ai_move = ai_bot.make_move(game)
        
        if ai_move:
            game.make_move(ai_move[0], ai_move[1])
    
    return {
        "game_id": game_id,
        **game.get_board_state()
    }

@app.delete("/games/{game_id}")
async def delete_game(game_id: str):
    if game_id not in active_games:
        raise HTTPException(status_code=404, detail="Game not found")
    
    del active_games[game_id]
    
    return {"message": "Game deleted successfully"}

@app.websocket("/ws/{game_id}")
async def websocket_endpoint(websocket: WebSocket, game_id: str):
    await websocket.accept()
    
    if game_id not in active_connections:
        active_connections[game_id] = []
    
    # Add this connection to the list
    connection_id = str(uuid.uuid4())
    active_connections[game_id].append({"id": connection_id, "websocket": websocket})
    
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            # Handle different message types
            if message.get("type") == "move":
                if game_id not in active_games:
                    await websocket.send_json({"error": "Game not found"})
                    continue
                
                game = active_games[game_id]["game"]
                x, y = message.get("x"), message.get("y")
                
                if game.make_move(x, y):
                    # Broadcast updated game state to all connections for this game
                    for conn in active_connections[game_id]:
                        await conn["websocket"].send_json({
                            "type": "game_update",
                            "game_id": game_id,
                            **game.get_board_state()
                        })
                else:
                    await websocket.send_json({"error": "Invalid move"})
            
            elif message.get("type") == "chat":
                # Broadcast chat message to all connections for this game
                for conn in active_connections[game_id]:
                    await conn["websocket"].send_json({
                        "type": "chat",
                        "sender": message.get("sender", "Anonymous"),
                        "message": message.get("message", "")
                    })
    
    except WebSocketDisconnect:
        # Remove this connection from the list
        active_connections[game_id] = [
            conn for conn in active_connections[game_id] if conn["id"] != connection_id
        ]
        
        # If no connections left for this game, clean up
        if not active_connections[game_id]:
            del active_connections[game_id]
            
            # Optionally, also delete the game if no one is connected
            if game_id in active_games:
                del active_games[game_id]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)