# Advanced Tic-Tac-Toe Game

A modern implementation of the classic Tic-Tac-Toe game with multiple variants, AI opponents, and multiplayer capabilities.

## Features

- **Multiple Game Variants**:
  - Classic 3x3 Tic-Tac-Toe
  - 4x4 Grid
  - Misère (Reverse) - where getting three in a row loses
  - Ultimate Tic-Tac-Toe - a 3x3 grid of 3x3 Tic-Tac-Toe boards

- **Single-player Mode**:
  - AI opponents with varying difficulty levels (Easy, Medium, Hard, Unbeatable)
  - Choose to play as X (first move) or O (AI goes first)
  - AI adapts to different game variants

- **Multiplayer Options**:
  - Local multiplayer (same device)
  - Online multiplayer with matchmaking (coming soon)

- **Enhanced User Experience**:
  - Dark/light theme toggle
  - Sound effects for moves, wins, and draws
  - Winning animations with confetti effect
  - Responsive design for all devices (mobile, tablet, desktop)
  - Move history tracking with player symbols
  - Game state indicators showing current player and winner

## Tech Stack

- **Frontend**: React.js
- **Backend**: Node.js (Express) or Python (FastAPI)
- **Database**: MongoDB for user accounts, game history, and leaderboards
- **Authentication**: JWT, Google OAuth, GitHub OAuth
- **Communication**: RESTful API and WebSockets
- **Real-time Features**: Socket.IO for live game updates and matchmaking

## Project Structure

```
TicTacToeGame/
├── backend/                        # Python backend
│   ├── app.py                     # FastAPI entrypoint
│   ├── game_logic/
│   │   ├── base_game.py           # Core abstract class for all games
│   │   ├── classic_3x3.py         # Classic 3x3 logic
│   │   └── ai_bot.py              # AI strategies and difficulty
│   └── utils/                     # Utility functions
│
├── frontend/                      # React frontend
│   ├── public/
│   │   ├── index.html
│   │   ├── manifest.json
│   │   └── sounds/                # Game sound effects
│   └── src/
│       ├── components/
│       │   ├── Board3x3.jsx
│       │   └── GameControls.jsx
│       ├── pages/
│       │   ├── Home.jsx
│       │   └── GameRoom.jsx
│       ├── styles/
│       │   ├── App.css
│       │   ├── Board.css
│       │   ├── GameControls.css
│       │   ├── GameRoom.css
│       │   ├── Home.css
│       │   └── index.css
│       ├── App.jsx
│       └── index.js
```

## Documentation

- [How to Play](HOW_TO_PLAY.md) - Detailed instructions for each game variant
- [Sound Files](SOUND_FILES.md) - Information about game sound effects
- [Testing Guide](TESTING.md) - How to test the game
- [Setup Guide](SETUP.md) - Detailed setup instructions

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- Python (v3.8 or higher)

### Quick Start (No Node.js Required)

If you don't have Node.js installed, you can still test the game using the included HTML test client:

1. Set up the backend:
   ```
   cd TicTacToeGame/backend
   pip install -r requirements.txt
   python run_server.py
   ```

2. Open `test_client.html` in your browser to play the game

### Installation

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/advanced-tic-tac-toe.git
   cd advanced-tic-tac-toe
   ```

2. Set up the backend:
   ```
   cd TicTacToeGame/backend
   pip install -r requirements.txt
   ```

3. Set up the frontend:
   ```
   cd ../frontend
   npm install
   ```

### Running the Application

1. Start the backend server:
   ```
   cd TicTacToeGame/backend
   uvicorn app:app --reload
   ```

2. Start the frontend development server:
   ```
   cd TicTacToeGame/frontend
   npm start
   ```

3. Open your browser and navigate to `http://localhost:3000`

## Deployment

### Backend

The backend can be deployed to platforms like Render, Vercel, or fly.io.

### Frontend

The frontend can be deployed to GitHub Pages or Netlify.

## User Features

### Authentication
- Register with email/password or OAuth (Google, GitHub)
- Secure login with JWT authentication
- Password reset functionality
- Profile management

### User Dashboard
- View game statistics and ELO rating
- Track win/loss/draw history
- View recent games
- Customize profile settings

### Matchmaking System
- Find opponents of similar skill level
- Adjustable skill range for matchmaking
- Real-time notifications when match is found
- Multiple game variant selection

### Leaderboards
- Global leaderboard showing top players
- Game-specific leaderboards for each variant
- Personal ranking information
- Detailed player statistics

## Future Enhancements

- Friend system with direct game invitations
- Tournaments and competitive seasons
- Achievements and rewards system
- Spectator mode for watching high-level games
- Replay system for reviewing past games
- Mobile app version

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Troubleshooting

### Sound Files Error

If you see an error like "The element has no supported sources" in the browser console, it's because the game is trying to play sound effects but can't find the sound files. See [SOUND_FILES.md](SOUND_FILES.md) for solutions.

### Other Issues

- If you have trouble with the React frontend, try the simple HTML test client (`test_client.html`)
- For detailed testing instructions, see [TESTING.md](TESTING.md)
- For setup instructions, see [SETUP.md](SETUP.md)

## Acknowledgments

- Inspired by the classic Tic-Tac-Toe game
- Built with modern web technologies