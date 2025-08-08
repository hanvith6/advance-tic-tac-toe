# Database Setup for Tic-Tac-Toe Game

This document explains how to set up and configure the MongoDB database for the Tic-Tac-Toe game.

## Prerequisites

- MongoDB (v4.4 or higher)
- Node.js (v14 or higher)

## Local Setup

1. Install MongoDB on your local machine:
   - [MongoDB Installation Guide](https://docs.mongodb.com/manual/installation/)

2. Start MongoDB service:
   ```
   sudo systemctl start mongod
   ```

3. Create a new database:
   ```
   mongo
   > use tic-tac-toe
   ```

4. The application will automatically create the necessary collections when it first runs.

## Cloud Setup (MongoDB Atlas)

For production environments, we recommend using MongoDB Atlas:

1. Create a MongoDB Atlas account at [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)

2. Create a new cluster

3. Create a database user with read/write permissions

4. Whitelist your IP address or set it to allow access from anywhere (for development only)

5. Get your connection string from the "Connect" button

6. Set the connection string as an environment variable:
   ```
   export MONGODB_URI="mongodb+srv://<username>:<password>@<cluster-url>/tic-tac-toe?retryWrites=true&w=majority"
   ```

## Database Schema

The application uses the following collections:

### Users
Stores user information, authentication details, and game statistics.

### Games
Stores information about each game, including moves, players, and results.

### Matchmaking
Stores active matchmaking requests for online play.

## Indexes

The following indexes are recommended for optimal performance:

```javascript
// Users collection
db.users.createIndex({ username: 1 }, { unique: true });
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ elo_rating: -1 });

// Games collection
db.games.createIndex({ 'players.user_id': 1 });
db.games.createIndex({ status: 1 });
db.games.createIndex({ game_type: 1 });
db.games.createIndex({ created_at: -1 });

// Matchmaking collection
db.matchmaking.createIndex({ user_id: 1 });
db.matchmaking.createIndex({ status: 1 });
db.matchmaking.createIndex({ game_type: 1 });
db.matchmaking.createIndex({ elo_rating: 1 });
db.matchmaking.createIndex({ created_at: 1 }, { expireAfterSeconds: 3600 }); // TTL index
```

## Data Backup

For production environments, set up regular backups:

1. Using MongoDB Atlas:
   - Enable automated backups in the Atlas dashboard

2. Using mongodump (for local MongoDB):
   ```
   mongodump --db tic-tac-toe --out /path/to/backup/directory
   ```

## Monitoring

Monitor database performance using:

1. MongoDB Atlas monitoring tools (for cloud setup)
2. MongoDB Compass (for local development)
3. Prometheus and Grafana (for advanced monitoring)

## Security Considerations

1. Always use strong passwords for database users
2. Enable MongoDB authentication
3. Use TLS/SSL for database connections
4. Regularly update MongoDB to the latest stable version
5. Implement proper access controls and network security
6. Never expose MongoDB directly to the internet