const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const matchmakingController = require('../controllers/matchmakingController');
const leaderboardController = require('../controllers/leaderboardController');
const gameController = require('../controllers/gameController');
const auth = require('../middleware/auth');

// Auth routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.post('/auth/google', authController.googleAuth);
router.post('/auth/github', authController.githubAuth);
router.post('/auth/logout', authController.logout);
router.get('/auth/me', auth, authController.getCurrentUser);
router.put('/auth/me', auth, authController.updateProfile);
router.post('/auth/password/change', auth, authController.changePassword);

// Game routes
router.post('/games', auth, gameController.createGame);
router.get('/games/:id', auth, gameController.getGame);
router.post('/games/:id/move', auth, gameController.makeMove);
router.get('/games/history', auth, gameController.getGameHistory);
router.delete('/games/:id', auth, gameController.abandonGame);

// Matchmaking routes
router.post('/matchmaking', auth, matchmakingController.enterQueue);
router.delete('/matchmaking', auth, matchmakingController.leaveQueue);
router.get('/matchmaking/status', auth, matchmakingController.getStatus);

// Leaderboard routes
router.get('/leaderboard', leaderboardController.getGlobalLeaderboard);
router.get('/leaderboard/:gameType', leaderboardController.getGameTypeLeaderboard);
router.get('/stats/me', auth, leaderboardController.getUserStats);

module.exports = router;