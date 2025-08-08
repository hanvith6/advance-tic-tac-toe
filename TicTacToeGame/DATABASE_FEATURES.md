# Database and Authentication Features

This document outlines the database and authentication features implemented in the Advanced Tic-Tac-Toe game.

## Database Structure

### User Collection
- Stores user profiles, authentication details, and game statistics
- Includes fields for username, email, password (hashed), profile picture, ELO rating
- Tracks user statistics like games played, won, lost, and drawn
- Supports multiple authentication methods (local, Google, GitHub)

### Game Collection
- Records all games played on the platform
- Stores game type, players, moves, and results
- Tracks ELO rating changes for each player
- Maintains complete move history for replay functionality
- Supports different game variants (classic, 4x4, misère, ultimate)

### Matchmaking Collection
- Manages the matchmaking queue for online play
- Matches players based on game type and skill level
- Uses TTL (Time-To-Live) indexes to automatically clean up old requests
- Tracks matchmaking statistics for system optimization

## Authentication System

### Local Authentication
- Secure username/email and password authentication
- Password hashing using bcrypt with salt
- JWT (JSON Web Tokens) for session management
- Password reset functionality via email

### OAuth Integration
- Google OAuth 2.0 for one-click sign-in
- GitHub OAuth for developer-friendly authentication
- Account linking to connect multiple auth methods
- Profile picture import from OAuth providers

### Security Features
- HTTPS for all communications
- JWT with appropriate expiration
- Password strength requirements
- Rate limiting for login attempts
- CSRF protection
- XSS prevention
- Input validation and sanitization

## User Management

### Profile Management
- User profile editing (username, email, profile picture)
- Password changing for local accounts
- Account deletion with data cleanup
- Last login tracking

### Statistics Tracking
- ELO rating system for skill measurement
- Win/loss/draw statistics overall and by game type
- Game history with detailed results
- Performance trends over time

## Matchmaking System

### Smart Matchmaking
- ELO-based matchmaking for fair competition
- Adjustable skill range preferences
- Game type selection
- Quick matching algorithm with fallback widening

### Real-time Updates
- WebSocket notifications for match found
- Match acceptance confirmation
- Opponent information display
- Timeout handling for unresponsive players

## Leaderboard System

### Global Leaderboard
- Ranking of all players by ELO rating
- Minimum game threshold to appear on leaderboard
- Pagination for performance
- User's personal rank indicator

### Game-specific Leaderboards
- Separate rankings for each game variant
- Win rate calculation and display
- Games played counter
- Top player highlighting

## Data Persistence

### Game History
- Complete move history for all games
- Game replay capability
- Result tracking for statistics
- Timestamp recording for activity analysis

### User Preferences
- Theme preference (dark/light mode)
- Sound settings
- Game variant preferences
- Matchmaking preferences

## API Endpoints

### Authentication Endpoints
- `/api/auth/register` - Create new account
- `/api/auth/login` - Login with credentials
- `/api/auth/google` - Google OAuth
- `/api/auth/github` - GitHub OAuth
- `/api/auth/me` - Get current user info
- `/api/auth/password/change` - Change password

### Game Endpoints
- `/api/games` - Create new game
- `/api/games/:id` - Get game by ID
- `/api/games/:id/move` - Make a move
- `/api/games/history` - Get user's game history

### Matchmaking Endpoints
- `/api/matchmaking` - Enter matchmaking queue
- `/api/matchmaking/status` - Check matchmaking status
- `/api/matchmaking/cancel` - Cancel matchmaking

### Leaderboard Endpoints
- `/api/leaderboard` - Get global leaderboard
- `/api/leaderboard/:gameType` - Get game-specific leaderboard
- `/api/stats/me` - Get current user's stats

## WebSocket Events

### Game Events
- `game_update` - Real-time game state updates
- `player_joined` - Notification when opponent connects
- `player_left` - Notification when opponent disconnects
- `game_over` - Game result announcement

### Matchmaking Events
- `matchmaking_update` - Queue status updates
- `match_found` - Notification when match is found
- `match_accepted` - Confirmation when both players accept
- `match_declined` - Notification when match is declined

### Chat Events
- `chat_message` - In-game chat functionality
- `typing_indicator` - Shows when opponent is typing

## Performance Optimizations

### Database Indexes
- Optimized indexes for common queries
- Compound indexes for complex queries
- TTL indexes for automatic cleanup
- Text indexes for search functionality

### Caching
- Leaderboard caching for faster loading
- User statistics caching
- Game state caching for active games
- Redis implementation for distributed caching

### Query Optimization
- Pagination for large result sets
- Projection to limit returned fields
- Aggregation pipeline optimization
- Batch operations for bulk updates




