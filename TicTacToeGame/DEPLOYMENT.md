# Deployment Guide

This guide provides instructions for deploying the Advanced Tic-Tac-Toe game with database and authentication features.

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- A domain name (for production deployment)
- Google Developer account (for Google OAuth)
- GitHub Developer account (for GitHub OAuth)

## Local Development Deployment

### 1. Set Up MongoDB

#### Install MongoDB Community Edition
Follow the [official MongoDB installation guide](https://docs.mongodb.com/manual/installation/) for your operating system.

#### Start MongoDB Service
```bash
# On Linux
sudo systemctl start mongod

# On macOS with Homebrew
brew services start mongodb-community

# On Windows
net start MongoDB
```

### 2. Configure Backend

#### Install Dependencies
```bash
cd TicTacToeGame/backend
npm install
```

#### Set Up Environment Variables
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:
```
PORT=8000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/tic-tac-toe
JWT_SECRET=your_secret_key_here
```

#### Start Backend Server
```bash
npm run dev
```

### 3. Configure Frontend

#### Install Dependencies
```bash
cd TicTacToeGame/frontend
npm install
```

#### Configure API URL
Edit `src/config.js` to point to your backend:
```javascript
export const API_URL = 'http://localhost:8000/api';
export const SOCKET_URL = 'http://localhost:8000';
```

#### Start Frontend Development Server
```bash
npm start
```

## Production Deployment

### 1. Database Deployment

#### Option 1: MongoDB Atlas (Recommended)
1. Create a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
2. Create a new cluster
3. Create a database user with read/write permissions
4. Whitelist your application server IP
5. Get your connection string 
const { MongoClient, ServerApiVersion } = require('mongodb');
const uri = "mongodb+srv://hbhimire:Gitam@hani6@cluster0.k0jrk6o.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});
async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    await client.close();
  }
}
run().catch(console.dir);

#### Option 2: Self-hosted MongoDB
1. Install MongoDB on your server
2. Configure security (authentication, firewall)
3. Set up regular backups
4. Configure MongoDB for production use

### 2. Backend Deployment

#### Option 1: Heroku
1. Create a Heroku account and install Heroku CLI
2. Create a new Heroku app:
   ```bash
   heroku create tic-tac-toe-backend
   ```
3. Add MongoDB add-on or configure environment variable for MongoDB Atlas:
   ```bash
   heroku config:set MONGODB_URI=your_mongodb_connection_string
   ```
4. Set other environment variables:
   ```bash
   heroku config:set JWT_SECRET=your_production_secret
   heroku config:set NODE_ENV=production
   ```
5. Deploy the backend:
   ```bash
   git subtree push --prefix TicTacToeGame/backend heroku main
   ```

#### Option 2: AWS/DigitalOcean/GCP
1. Create a virtual machine instance
2. Install Node.js and PM2:
   ```bash
   npm install -g pm2
   ```
3. Clone your repository and install dependencies
4. Set up environment variables
5. Start the server with PM2:
   ```bash
   pm2 start server.js --name tic-tac-toe-backend
   ```
6. Configure Nginx as a reverse proxy
7. Set up SSL with Let's Encrypt

### 3. Frontend Deployment

#### Option 1: Netlify
1. Create a Netlify account
2. Connect your GitHub repository
3. Configure build settings:
   - Build command: `cd TicTacToeGame/frontend && npm run build`
   - Publish directory: `TicTacToeGame/frontend/build`
4. Set environment variables:
   ```
   REACT_APP_API_URL=https://your-backend-url.com/api
   REACT_APP_SOCKET_URL=https://your-backend-url.com
   ```
5. Deploy the site

#### Option 2: Vercel
1. Create a Vercel account
2. Connect your GitHub repository
3. Configure build settings:
   - Root Directory: `TicTacToeGame/frontend`
   - Build Command: `npm run build`
   - Output Directory: `build`
4. Set environment variables
5. Deploy the site

### 4. OAuth Configuration

#### Google OAuth
1. Go to the [Google Developer Console](https://console.developers.google.com/)
2. Create a new project
3. Configure the OAuth consent screen
4. Create OAuth 2.0 credentials
5. Add authorized JavaScript origins:
   - `https://your-frontend-domain.com`
6. Add authorized redirect URIs:
   - `https://your-backend-domain.com/api/auth/google/callback`
7. Copy the Client ID and Client Secret to your backend environment variables

#### GitHub OAuth
1. Go to GitHub [Developer Settings](https://github.com/settings/developers)
2. Create a new OAuth App
3. Set the homepage URL to your frontend domain
4. Set the callback URL to:
   - `https://your-backend-domain.com/api/auth/github/callback`
5. Copy the Client ID and Client Secret to your backend environment variables

## Security Considerations

### SSL/TLS
Always use HTTPS in production. Configure SSL certificates using:
- Let's Encrypt with Certbot
- AWS Certificate Manager (for AWS deployments)
- Netlify/Vercel automatic SSL

### Environment Variables
- Never commit `.env` files to your repository
- Use environment variable management in your hosting platform
- Rotate secrets periodically

### Database Security
- Use strong passwords for database users
- Restrict network access to the database
- Enable MongoDB authentication
- Regularly backup your database

### API Security
- Implement rate limiting
- Use CORS to restrict access to your API
- Validate and sanitize all user inputs
- Implement proper error handling

## Monitoring and Maintenance

### Application Monitoring
- Set up logging with a service like Loggly or Papertrail
- Use Sentry for error tracking
- Implement health check endpoints

### Database Monitoring
- Monitor database performance with MongoDB Atlas metrics
- Set up alerts for high CPU/memory usage
- Monitor disk space regularly

### Regular Updates
- Keep dependencies updated
- Apply security patches promptly
- Perform regular database maintenance

## Scaling Considerations

### Horizontal Scaling
- Use a load balancer for multiple backend instances
- Implement sticky sessions for WebSocket connections
- Consider containerization with Docker and Kubernetes

### Database Scaling
- Set up MongoDB replica sets for redundancy
- Consider sharding for very large datasets
- Implement proper indexing for performance

### CDN Integration
- Use a CDN for static assets
- Configure proper cache headers
- Consider edge functions for global performance