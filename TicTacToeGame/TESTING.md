# Testing the Tic-Tac-Toe Game

This document provides instructions on how to test the Tic-Tac-Toe game.

## Quick Test (No Node.js Required)

1. Start the backend server:
   ```
   cd "/Users/hanvith/adavance tic tac toe /TicTacToeGame/backend"
   python run_server.py
   ```

2. Open the `test_client.html` file in your browser:
   - You can do this by navigating to the file in Finder and double-clicking it
   - Or by dragging the file into your browser window

3. In the test client:
   - Click "New Game" to start a new game
   - Select the AI difficulty from the dropdown
   - Click on the cells to make your moves
   - The AI will automatically make its move after you

## Testing the Full React Frontend (Requires Node.js)

If you don't have Node.js installed, you can install it using the provided script:

```
cd "/Users/hanvith/adavance tic tac toe /TicTacToeGame"
./install_node.sh
```

Once Node.js is installed:

1. Start the backend server (if not already running):
   ```
   cd "/Users/hanvith/adavance tic tac toe /TicTacToeGame/backend"
   python run_server.py
   ```

2. In a new terminal window, start the frontend:
   ```
   cd "/Users/hanvith/adavance tic tac toe /TicTacToeGame/frontend"
   npm install
   npm start
   ```

3. The React app should automatically open in your browser at http://localhost:3000

## API Testing

You can also test the API directly using curl or a tool like Postman:

1. Create a new game:
   ```
   curl -X POST http://localhost:8000/games \
     -H "Content-Type: application/json" \
     -d '{"game_type": "classic_3x3", "mode": "single_player", "difficulty": "easy"}'
   ```

2. Make a move (replace `{game_id}` with the actual game ID):
   ```
   curl -X POST http://localhost:8000/games/{game_id}/move \
     -H "Content-Type: application/json" \
     -d '{"x": 0, "y": 0}'
   ```

3. Get game state:
   ```
   curl http://localhost:8000/games/{game_id}
   ```

## Troubleshooting

- If you see CORS errors in the browser console, make sure the backend server is running
- If the test client can't connect to the API, check that the backend server is running on port 8000
- If you see Python import errors, make sure you've installed all the required packages with `pip install -r requirements.txt`