const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const { User, Game } = require('./database/schema');

// Environment variables would be loaded from .env file
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';

// Store active connections
const activeConnections = new Map();

// Initialize Socket.IO
let io;

const initializeSocket = (server) => {
  io = socketIo(server, {
    cors: {
      origin: '*', // In production, restrict to your domain
      methods: ['GET', 'POST']
    }
  });
  
  // Middleware to authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }
      
      // Verify token
      const decoded = jwt.verify(token, JWT_SECRET);
      
      // Get user
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }
      
      // Attach user to socket
      socket.user = user;
      next();
    } catch (error) {
      console.error('Socket authentication error:', error);
      next(new Error('Authentication error'));
    }
  });
  
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.username} (${socket.user._id})`);
    
    // Add user to their own room for private messages
    socket.join(socket.user._id.toString());
    
    // Store connection
    if (!activeConnections.has(socket.user._id.toString())) {
      activeConnections.set(socket.user._id.toString(), []);
    }
    activeConnections.get(socket.user._id.toString()).push(socket.id);
    
    // Update user's online status
    User.findByIdAndUpdate(socket.user._id, { is_online: true })
      .catch(err => console.error('Error updating online status:', err));
    
    // Broadcast user's online status to friends
    // This would require a friends list implementation
    
    // Handle joining a game room
    socket.on('join_game', async (gameId) => {
      try {
        // Check if game exists and user is a player
        const game = await Game.findOne({
          _id: gameId,
          'players.user_id': socket.user._id
        });
        
        if (!game) {
          socket.emit('error', { message: 'Game not found or you are not a player' });
          return;
        }
        
        // Join game room
        socket.join(`game:${gameId}`);
        console.log(`${socket.user.username} joined game room: ${gameId}`);
        
        // Notify other players
        socket.to(`game:${gameId}`).emit('player_joined', {
          user_id: socket.user._id,
          username: socket.user.username
        });
      } catch (error) {
        console.error('Join game error:', error);
        socket.emit('error', { message: 'Error joining game' });
      }
    });
    
    // Handle leaving a game room
    socket.on('leave_game', (gameId) => {
      socket.leave(`game:${gameId}`);
      console.log(`${socket.user.username} left game room: ${gameId}`);
      
      // Notify other players
      socket.to(`game:${gameId}`).emit('player_left', {
        user_id: socket.user._id,
        username: socket.user.username
      });
    });
    
    // Handle game moves
    socket.on('make_move', async (data) => {
      try {
        const { gameId, x, y } = data;
        
        // Check if game exists and user is a player
        const game = await Game.findOne({
          _id: gameId,
          'players.user_id': socket.user._id,
          status: 'active'
        });
        
        if (!game) {
          socket.emit('error', { message: 'Game not found, inactive, or you are not a player' });
          return;
        }
        
        // Check if it's user's turn
        // This would require game logic implementation
        
        // Make move
        // This would require game logic implementation
        
        // Broadcast updated game state
        io.to(`game:${gameId}`).emit('game_update', {
          // Updated game state
        });
      } catch (error) {
        console.error('Make move error:', error);
        socket.emit('error', { message: 'Error making move' });
      }
    });
    
    // Handle chat messages
    socket.on('send_message', (data) => {
      const { gameId, message } = data;
      
      // Broadcast message to game room
      io.to(`game:${gameId}`).emit('chat_message', {
        user_id: socket.user._id,
        username: socket.user.username,
        message,
        timestamp: new Date()
      });
    });
    
    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.username} (${socket.user._id})`);
      
      // Remove connection from active connections
      const userConnections = activeConnections.get(socket.user._id.toString()) || [];
      const updatedConnections = userConnections.filter(id => id !== socket.id);
      
      if (updatedConnections.length === 0) {
        // No more active connections for this user
        activeConnections.delete(socket.user._id.toString());
        
        // Update user's online status
        User.findByIdAndUpdate(socket.user._id, { is_online: false })
          .catch(err => console.error('Error updating online status:', err));
        
        // Broadcast user's offline status to friends
        // This would require a friends list implementation
      } else {
        // User still has other active connections
        activeConnections.set(socket.user._id.toString(), updatedConnections);
      }
    });
  });
  
  return io;
};

// Function to send a message to a specific user
const sendToUser = (userId, event, data) => {
  const userConnections = activeConnections.get(userId.toString());
  
  if (userConnections && userConnections.length > 0) {
    io.to(userId.toString()).emit(event, data);
    return true;
  }
  
  return false;
};

// Function to broadcast to all connected users
const broadcastToAll = (event, data) => {
  io.emit(event, data);
};

module.exports = {
  initializeSocket,
  sendToUser,
  broadcastToAll,
  get io() {
    return io;
  }
};