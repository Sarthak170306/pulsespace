import React, { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../context/AuthContext';
import { Home, TrendingUp, Plus, Hash } from 'lucide-react';

const Sidebar = ({ onSelectCommunity, activeCommunityName, activeTab, onSelectTab, onOpenCreateCommunity }) => {
  const { user } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCommunities = async () => {
    try {
      const res = await fetch(`${API_URL}/communities`);
      if (res.ok) {
        const data = await res.json();
        setCommunities(data);
      }
    } catch (err) {
      console.error('Error fetching communities for sidebar:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunities();
    window.addEventListener('refreshCommunities', fetchCommunities);
    return () => {
      window.removeEventListener('refreshCommunities', fetchCommunities);
    };
  }, []);

  return (
    <aside className="left-sidebar glass">
      <div className="sidebar-group">
        <button 
          className={`sidebar-link ${activeTab === 'home' && !activeCommunityName ? 'active' : ''}`}
          onClick={() => {
            onSelectTab('home');
            onSelectCommunity(null);
          }}
        >
          <Home size={18} /> Home Feed
        </button>
        <button 
          className={`sidebar-link ${activeTab === 'popular' && !activeCommunityName ? 'active' : ''}`}
          onClick={() => {
            onSelectTab('popular');
            onSelectCommunity(null);
          }}
        >
          <TrendingUp size={18} /> Hot Trending
        </button>
      </div>

      <div className="sidebar-divider"></div>

      <div className="sidebar-section">
        <div className="sidebar-section-header">
          <span>PULSE CHANNELS</span>
          {user && (
            <button className="section-action btn-icon" onClick={onOpenCreateCommunity} title="Create Channel">
              <Plus size={14} />
            </button>
          )}
        </div>

        <div className="communities-list">
          {loading ? (
            <div className="sidebar-loading">
              <div className="skeleton sidebar-skeleton"></div>
              <div className="skeleton sidebar-skeleton"></div>
              <div className="skeleton sidebar-skeleton"></div>
            </div>
          ) : communities.length === 0 ? (
            <p className="no-communities-text">No active channels.</p>
          ) : (
            communities.map(c => (
              <button 
                key={c.id} 
                className={`community-link ${activeCommunityName === c.name ? 'active' : ''}`}
                onClick={() => onSelectCommunity(c)}
              >
                <Hash size={16} className="hash-icon" />
                <span className="c-name">p/{c.name}</span>
                {c.post_count > 0 && <span className="c-count">{c.post_count}</span>}
              </button>
            ))
          )}
        </div>
      </div>

      <style>{`
        .left-sidebar {
          position: sticky;
          top: 88px;
          height: calc(100vh - 120px);
          border-radius: var(--radius-lg);
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          gap: 18px;
          overflow-y: auto;
        }

        .sidebar-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-secondary);
          transition: var(--transition-normal);
          text-align: left;
        }

        .sidebar-link:hover, .community-link:hover {
          background-color: var(--bg-secondary);
          color: white;
          transform: translateX(2px);
        }

        .sidebar-link.active, .community-link.active {
          background-color: rgba(99, 102, 241, 0.08);
          color: var(--accent-color);
          border-left: 3px solid var(--accent-color);
          border-top-left-radius: 0;
          border-bottom-left-radius: 0;
        }

        .sidebar-divider {
          height: 1px;
          background-color: var(--border-color);
          margin: 4px 0;
        }

        .sidebar-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .sidebar-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 12px;
          font-size: 0.72rem;
          font-weight: 800;
          color: var(--text-muted);
          letter-spacing: 0.8px;
        }

        .section-action {
          width: 22px;
          height: 22px;
          color: var(--text-secondary);
        }

        .communities-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .community-link {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 10px 14px;
          border-radius: var(--radius-md);
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text-secondary);
          transition: var(--transition-normal);
          text-align: left;
        }

        .hash-icon {
          color: var(--text-muted);
        }

        .community-link.active .hash-icon {
          color: var(--accent-color);
        }

        .c-name {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .c-count {
          font-size: 0.75rem;
          background-color: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          padding: 2px 8px;
          border-radius: var(--radius-full);
          font-weight: 700;
        }

        .no-communities-text {
          font-size: 0.8rem;
          color: var(--text-muted);
          padding: 10px 12px;
        }

        .sidebar-loading {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 5px;
        }

        .sidebar-skeleton {
          height: 34px;
          border-radius: var(--radius-sm);
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
