import React, { useState, useEffect } from 'react';
import { API_URL } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import { Calendar, User, Compass, AlertCircle, ShieldAlert } from 'lucide-react';

const CommunityDetail = ({ communityName, onSelectPost, onSelectCommunityById, onOpenAuthModal, refreshFeedTrigger }) => {
  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCommunityData = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/communities/r/${communityName}`);
        const data = await res.json();
        
        if (!res.ok) {
          throw new Error(data.error || 'Failed to fetch community data');
        }

        setCommunity(data.community);
        setPosts(data.posts);
      } catch (err) {
        console.error('Error fetching community details:', err);
        setError(err.message || 'Error occurred while loading community.');
      } finally {
        setLoading(false);
      }
    };

    if (communityName) {
      fetchCommunityData();
    }
  }, [communityName, refreshFeedTrigger]);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="community-page-container">
        <div className="feed-section">
          <div className="skeleton-banner skeleton"></div>
          <div className="loading-skeletons">
            {[1, 2].map(i => (
              <div key={i} className="post-skeleton glass">
                <div className="skeleton skeleton-title"></div>
                <div className="skeleton skeleton-text"></div>
                <div className="skeleton skeleton-rect"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !community) {
    return (
      <div className="error-view glass">
        <AlertCircle size={40} className="error-icon" />
        <h3>Community Not Found</h3>
        <p>{error || "The community you are looking for does not exist or has been removed."}</p>
      </div>
    );
  }

  return (
    <div className="community-page-container">
      {/* 1. Feed Section */}
      <div className="feed-section">
        {/* Community Header Banner */}
        <div className="community-header glass">
          <div className="c-avatar">r/</div>
          <div className="c-details">
            <h1 className="c-title">r/{community.name}</h1>
            <p className="c-desc">{community.description || "Welcome to r/" + community.name}</p>
          </div>
        </div>

        {/* Community Posts */}
        <div className="posts-feed">
          {posts.length === 0 ? (
            <div className="no-posts glass">
              <Compass size={40} className="no-posts-icon" />
              <h3>r/{community.name} is quiet...</h3>
              <p>There are no posts here yet. Be the first to start the discussion!</p>
            </div>
          ) : (
            posts.map(post => (
              <PostCard 
                key={post.id} 
                post={post}
                onSelectPost={onSelectPost}
                onSelectCommunityById={onSelectCommunityById}
                onOpenAuthModal={onOpenAuthModal}
              />
            ))
          )}
        </div>
      </div>

      {/* 2. Right Sidebar panel */}
      <aside className="right-sidebar">
        <div className="right-sidebar-panel glass">
          <h3 className="panel-title">About Community</h3>
          <p className="panel-desc">{community.description || "No description provided."}</p>
          <div className="panel-divider"></div>
          
          <div className="comm-meta-item">
            <Calendar size={16} className="meta-icon" />
            <span>Created <strong>{formatDate(community.created_at)}</strong></span>
          </div>

          <div className="comm-meta-item">
            <User size={16} className="meta-icon" />
            <span>Moderator: <strong>u/{community.creator_name || 'Anonymous'}</strong></span>
          </div>
          
          <div className="panel-divider"></div>
          <div className="comm-stats">
            <div className="stat-box">
              <span className="stat-num">{posts.length}</span>
              <span className="stat-label">posts</span>
            </div>
            <div className="stat-box">
              <span className="stat-num">1</span>
              <span className="stat-label">online</span>
            </div>
          </div>
        </div>
      </aside>

      <style>{`
        .community-page-container {
          display: grid;
          grid-template-columns: 1fr 310px;
          gap: 20px;
          width: 100%;
        }

        @media (max-width: 1024px) {
          .community-page-container {
            grid-template-columns: 1fr;
          }
          .right-sidebar {
            display: none;
          }
        }

        .feed-section {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        /* Community Header Banner */
        .community-header {
          display: flex;
          align-items: center;
          padding: 24px;
          border-radius: var(--radius-lg);
          gap: 20px;
          border: 1px solid var(--border-color);
          background: linear-gradient(135deg, rgba(var(--accent-rgb), 0.05) 0%, rgba(13, 18, 31, 0.7) 100%);
        }

        .c-avatar {
          width: 60px;
          height: 60px;
          border-radius: var(--radius-full);
          background-color: var(--accent-color);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 800;
          color: white;
          box-shadow: 0 0 15px rgba(var(--accent-rgb), 0.3);
          flex-shrink: 0;
        }

        .c-details {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .c-title {
          font-size: 1.6rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.1;
        }

        .c-desc {
          font-size: 0.95rem;
          color: var(--text-secondary);
          line-height: 1.4;
        }

        /* Sidebar Metadata */
        .comm-meta-item {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-bottom: 12px;
        }

        .comm-meta-item .meta-icon {
          color: var(--text-muted);
        }

        /* Stats */
        .comm-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .stat-box {
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          padding: 10px;
          border-radius: var(--radius-md);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .stat-num {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .stat-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 600;
          margin-top: 2px;
        }

        /* Error View */
        .error-view {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 40px;
          text-align: center;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          gap: 12px;
          max-width: 600px;
          margin: 40px auto;
        }

        .error-icon {
          color: #ef4444;
        }

        .error-view h3 {
          font-size: 1.3rem;
          font-weight: 700;
        }

        .error-view p {
          color: var(--text-secondary);
          line-height: 1.4;
          font-size: 0.95rem;
        }

        .skeleton-banner {
          height: 110px;
          border-radius: var(--radius-lg);
          margin-bottom: 15px;
        }
      `}</style>
    </div>
  );
};

export default CommunityDetail;
