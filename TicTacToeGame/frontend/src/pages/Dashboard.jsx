import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    gamesPlayed: 0,
    gamesWon: 0,
    gamesTied: 0,
    gamesLost: 0,
    eloRating: 1000
  });
  const [recentGames, setRecentGames] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userData = localStorage.getItem('user');
    
    if (!isLoggedIn || !userData) {
      navigate('/login');
      return;
    }
    
    setUser(JSON.parse(userData));
    
    // Fetch user stats and recent games
    // This is a placeholder for the actual API call
    setTimeout(() => {
      // Mock data
      setStats({
        gamesPlayed: 42,
        gamesWon: 25,
        gamesTied: 10,
        gamesLost: 7,
        eloRating: 1250
      });
      
      setRecentGames([
        {
          id: '1',
          date: '2023-10-15',
          opponent: 'AI (Hard)',
          gameType: 'classic_3x3',
          result: 'win'
        },
        {
          id: '2',
          date: '2023-10-14',
          opponent: 'JohnDoe',
          gameType: 'grid_4x4',
          result: 'loss'
        },
        {
          id: '3',
          date: '2023-10-12',
          opponent: 'AI (Medium)',
          gameType: 'misere',
          result: 'win'
        },
        {
          id: '4',
          date: '2023-10-10',
          opponent: 'JaneSmith',
          gameType: 'classic_3x3',
          result: 'tie'
        },
        {
          id: '5',
          date: '2023-10-08',
          opponent: 'AI (Easy)',
          gameType: 'ultimate',
          result: 'win'
        }
      ]);
      
      setLoading(false);
    }, 1000);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Player Dashboard</h1>
        <button className="logout-button" onClick={handleLogout}>Logout</button>
      </div>
      
      <div className="dashboard-content">
        <div className="user-profile-card">
          <div className="user-avatar">
            {/* Placeholder avatar using first letter of username */}
            <div className="avatar-placeholder">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
          </div>
          <div className="user-info">
            <h2>{user?.username || 'User'}</h2>
            <p className="user-email">{user?.email || 'email@example.com'}</p>
            <div className="user-rating">
              <span className="rating-label">ELO Rating:</span>
              <span className="rating-value">{stats.eloRating}</span>
            </div>
            <Link to="/profile" className="edit-profile-link">Edit Profile</Link>
          </div>
        </div>
        
        <div className="stats-card">
          <h2>Game Statistics</h2>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">{stats.gamesPlayed}</div>
              <div className="stat-label">Games Played</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.gamesWon}</div>
              <div className="stat-label">Wins</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.gamesTied}</div>
              <div className="stat-label">Ties</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.gamesLost}</div>
              <div className="stat-label">Losses</div>
            </div>
          </div>
          <div className="win-rate">
            <div className="win-rate-label">Win Rate:</div>
            <div className="win-rate-value">
              {stats.gamesPlayed > 0 
                ? `${Math.round((stats.gamesWon / stats.gamesPlayed) * 100)}%` 
                : '0%'}
            </div>
          </div>
        </div>
        
        <div className="recent-games-card">
          <h2>Recent Games</h2>
          {recentGames.length > 0 ? (
            <div className="games-list">
              {recentGames.map(game => (
                <div key={game.id} className={`game-item ${game.result}`}>
                  <div className="game-date">{game.date}</div>
                  <div className="game-details">
                    <div className="game-type">
                      {game.gameType === 'classic_3x3' && 'Classic 3x3'}
                      {game.gameType === 'grid_4x4' && 'Grid 4x4'}
                      {game.gameType === 'misere' && 'Misère'}
                      {game.gameType === 'ultimate' && 'Ultimate'}
                    </div>
                    <div className="game-opponent">vs {game.opponent}</div>
                  </div>
                  <div className="game-result">
                    {game.result === 'win' && 'Victory'}
                    {game.result === 'loss' && 'Defeat'}
                    {game.result === 'tie' && 'Draw'}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-games">No recent games found.</div>
          )}
        </div>
        
        <div className="actions-card">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <Link to="/" className="action-button">
              Play New Game
            </Link>
            <Link to="/matchmaking" className="action-button">
              Find Online Match
            </Link>
            <Link to="/leaderboard" className="action-button">
              View Leaderboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;