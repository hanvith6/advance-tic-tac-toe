# Setting Up and Running the Tic-Tac-Toe Game

This document provides step-by-step instructions to set up and run the Tic-Tac-Toe game on your local machine.

## Prerequisites

- Python 3.8 or higher
- Node.js 14 or higher
- npm or yarn

## Backend Setup

1. Navigate to the backend directory:
   ```
   cd TicTacToeGame/backend
   ```

2. Install the required Python packages:
   ```
   pip install -r requirements.txt
   ```

3. Run the backend server:
   ```
   python run_server.py
   ```
   
   The server will start at http://localhost:8000

## Frontend Setup

1. Navigate to the frontend directory:
   ```
   cd TicTacToeGame/frontend
   ```

2. Install the required Node.js packages:
   ```
   npm install
   ```
   or if you use yarn:
   ```
   yarn install
   ```

3. Start the development server:
   ```
   npm start
   ```
   or with yarn:
   ```
   yarn start
   ```
   
   The frontend will be available at http://localhost:3000

## Playing the Game

1. Open your browser and navigate to http://localhost:3000
2. Choose your game settings (game type, mode, difficulty)
3. Click "Start Game" to begin playing
4. Make your moves by clicking on the board cells

## Troubleshooting

- If you encounter CORS issues, make sure both the frontend and backend servers are running
- If the frontend can't connect to the backend, check that the backend server is running on port 8000
- If you see module import errors in the backend, make sure you've installed all the required packages

## Adding Sound Effects

The game uses sound effects for moves, wins, and draws. You need to add these sound files to the `TicTacToeGame/frontend/public/sounds/` directory:

- move.mp3 - Sound played when a move is made
- win.mp3 - Sound played when a player wins
- draw.mp3 - Sound played when the game ends in a draw

You can download free sound effects from websites like:
- https://freesound.org/
- https://mixkit.co/free-sound-effects/
- https://www.zapsplat.com/