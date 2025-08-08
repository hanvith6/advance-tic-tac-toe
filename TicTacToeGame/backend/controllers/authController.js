const jwt = require('jsonwebtoken');
const { User } = require('../database/schema');
const passport = require('passport');
const { OAuth2Client } = require('google-auth-library');

// Environment variables would be loaded from .env file
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

/**
 * Generate JWT token for authenticated user
 * @param {Object} user - User object
 * @returns {String} - JWT token
 */
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user._id,
      username: user.username,
      email: user.email
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

/**
 * Register a new user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });
    
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'User with this email or username already exists' 
      });
    }
    
    // Create new user
    const newUser = new User({
      username,
      email,
      password,
      auth_provider: 'local'
    });
    
    await newUser.save();
    
    // Generate token
    const token = generateToken(newUser);
    
    // Return user info and token
    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        profile_picture: newUser.profile_picture,
        elo_rating: newUser.elo_rating,
        stats: newUser.stats
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during registration' 
    });
  }
};

/**
 * Login user with email/username and password
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email
    const user = await User.findOne({ 
      $or: [{ email }, { username: email }] 
    });
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
    
    // Check if user is using OAuth
    if (user.auth_provider !== 'local') {
      return res.status(400).json({ 
        success: false, 
        message: `This account uses ${user.auth_provider} authentication. Please sign in with ${user.auth_provider}.` 
      });
    }
    
    // Check password
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }
    
    // Update last login
    user.last_login = Date.now();
    await user.save();
    
    // Generate token
    const token = generateToken(user);
    
    // Return user info and token
    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        profile_picture: user.profile_picture,
        elo_rating: user.elo_rating,
        stats: user.stats
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login' 
    });
  }
};

/**
 * Get current user info
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
    
    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

/**
 * Update user profile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updateProfile = async (req, res) => {
  try {
    const { username, email, profile_picture } = req.body;
    
    // Check if username or email is already taken
    if (username || email) {
      const existingUser = await User.findOne({
        $and: [
          { _id: { $ne: req.user.id } },
          { $or: [
            { username: username || '' },
            { email: email || '' }
          ]}
        ]
      });
      
      if (existingUser) {
        return res.status(400).json({ 
          success: false, 
          message: 'Username or email is already taken' 
        });
      }
    }
    
    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { 
        $set: { 
          username: username || req.user.username,
          email: email || req.user.email,
          profile_picture: profile_picture || req.user.profile_picture
        } 
      },
      { new: true }
    ).select('-password');
    
    res.status(200).json({
      success: true,
      user: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during profile update' 
    });
  }
};

/**
 * Change password
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Find user
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
    
    // Check if user is using OAuth
    if (user.auth_provider !== 'local') {
      return res.status(400).json({ 
        success: false, 
        message: `This account uses ${user.auth_provider} authentication and cannot change password.` 
      });
    }
    
    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Current password is incorrect' 
      });
    }
    
    // Update password
    user.password = newPassword;
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during password change' 
    });
  }
};

/**
 * Google OAuth login/register
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.googleAuth = async (req, res) => {
  try {
    const { idToken } = req.body;
    
    // Verify Google token
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: GOOGLE_CLIENT_ID
    });
    
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;
    
    // Check if user exists
    let user = await User.findOne({ 
      $or: [
        { email },
        { auth_provider: 'google', auth_provider_id: googleId }
      ] 
    });
    
    if (user) {
      // User exists, update Google ID if needed
      if (user.auth_provider !== 'google') {
        user.auth_provider = 'google';
        user.auth_provider_id = googleId;
        await user.save();
      }
    } else {
      // Create new user
      const username = email.split('@')[0] + Math.floor(Math.random() * 1000);
      
      user = new User({
        username,
        email,
        profile_picture: picture,
        auth_provider: 'google',
        auth_provider_id: googleId
      });
      
      await user.save();
    }
    
    // Update last login
    user.last_login = Date.now();
    await user.save();
    
    // Generate token
    const token = generateToken(user);
    
    // Return user info and token
    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        profile_picture: user.profile_picture,
        elo_rating: user.elo_rating,
        stats: user.stats
      }
    });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during Google authentication' 
    });
  }
};

/**
 * GitHub OAuth login/register
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.githubAuth = async (req, res) => {
  // This would be implemented similar to Google OAuth
  // but using GitHub's OAuth API
  res.status(501).json({ 
    success: false, 
    message: 'GitHub authentication not implemented yet' 
  });
};

/**
 * Logout user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.logout = (req, res) => {
  // JWT tokens are stateless, so we can't invalidate them server-side
  // The client should remove the token from storage
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
};