import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, LogOut, Plus, Search, User, ChevronDown, Activity } from 'lucide-react';

const Navbar = ({ onOpenAuth, onOpenCreatePost, onOpenCreateCommunity, onNavigateHome }) => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <nav className="navbar glass">
      <div className="nav-left" onClick={onNavigateHome}>
        <div className="logo-icon">
          <Activity size={22} className="pulse-icon-wave" />
        </div>
        <span className="logo-text">pulse<span className="logo-dot">space</span></span>
      </div>

      <div className="nav-center">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input type="text" placeholder="Search communities, posts or tags..." disabled />
        </div>
      </div>

      <div className="nav-right">
        {user ? (
          <div className="user-controls">
            <button className="btn btn-secondary create-comm-btn" onClick={onOpenCreateCommunity}>
              <Plus size={16} /> Create Community
            </button>
            
            <button className="btn btn-primary create-post-btn" onClick={onOpenCreatePost}>
              <Plus size={16} /> Create Post
            </button>

            <div className="user-profile-menu">
              <button className="profile-trigger" onClick={() => setDropdownOpen(!dropdownOpen)}>
                <div className="avatar">
                  <User size={18} />
                </div>
                <span className="username">{user.username}</span>
                <ChevronDown size={14} className={`chevron ${dropdownOpen ? 'rotated' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className="profile-dropdown glass">
                  <div className="dropdown-user-info">
                    <p className="u-label">Signed in as</p>
                    <p className="u-name">{user.username}</p>
                    <p className="u-email">{user.email}</p>
                  </div>
                  <div className="dropdown-divider"></div>
                  <button className="dropdown-item logout" onClick={() => { logout(); setDropdownOpen(false); }}>
                    <LogOut size={16} /> Log Out
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <button className="btn btn-primary login-btn" onClick={onOpenAuth}>
            <LogIn size={16} /> Log In / Sign Up
          </button>
        )}
      </div>

      <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
          z-index: 100;
          border-bottom: 1px solid var(--border-color);
        }

        .nav-left {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
        }

        .logo-icon {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-full);
          background: linear-gradient(135deg, var(--accent-color) 0%, #4f46e5 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 0 12px rgba(var(--accent-rgb), 0.4);
          position: relative;
        }

        .pulse-icon-wave {
          animation: heart-pulse 2s infinite ease-in-out;
        }

        @keyframes heart-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }

        .logo-text {
          font-size: 1.45rem;
          font-weight: 900;
          letter-spacing: -0.7px;
          color: var(--text-primary);
        }

        .logo-dot {
          color: #06b6d4; /* Neon cyan */
          font-weight: 500;
        }

        .nav-center {
          flex: 1;
          max-width: 520px;
          margin: 0 20px;
        }

        .search-bar {
          display: flex;
          align-items: center;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-full);
          padding: 7px 18px;
          width: 100%;
          transition: var(--transition-fast);
        }

        .search-icon {
          color: var(--text-muted);
          margin-right: 10px;
        }

        .search-bar input {
          width: 100%;
          font-size: 0.9rem;
          color: var(--text-primary);
        }

        .search-bar input::placeholder {
          color: var(--text-muted);
        }

        .nav-right {
          display: flex;
          align-items: center;
        }

        .user-controls {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        @media (max-width: 600px) {
          .create-comm-btn, .search-bar, .username {
            display: none !important;
          }
        }

        .user-profile-menu {
          position: relative;
        }

        .profile-trigger {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 5px 12px;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-full);
          transition: var(--transition-fast);
        }

        .profile-trigger:hover {
          background-color: var(--bg-tertiary);
          border-color: rgba(99, 102, 241, 0.2);
        }

        .avatar {
          width: 26px;
          height: 26px;
          border-radius: var(--radius-full);
          background-color: var(--bg-tertiary);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-secondary);
        }

        .username {
          font-size: 0.9rem;
          font-weight: 600;
        }

        .chevron {
          color: var(--text-secondary);
          transition: transform var(--transition-fast);
        }

        .chevron.rotated {
          transform: rotate(180deg);
        }

        /* Dropdown styling */
        .profile-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: 220px;
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-lg);
          padding: 8px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .dropdown-user-info {
          padding: 10px;
        }

        .u-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        .u-name {
          font-weight: 700;
          font-size: 0.95rem;
          margin-bottom: 2px;
        }

        .u-email {
          font-size: 0.8rem;
          color: var(--text-secondary);
          word-break: break-all;
        }

        .dropdown-divider {
          height: 1px;
          background-color: var(--border-color);
          margin: 4px 0;
        }

        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 10px;
          border-radius: var(--radius-sm);
          font-size: 0.9rem;
          font-weight: 600;
          text-align: left;
          color: var(--text-secondary);
          transition: var(--transition-fast);
        }

        .dropdown-item:hover {
          background-color: var(--bg-tertiary);
          color: var(--text-primary);
        }

        .dropdown-item.logout:hover {
          color: #f87171;
          background-color: rgba(239, 68, 68, 0.08);
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
