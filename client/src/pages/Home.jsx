import React, { useState, useEffect } from 'react';
import { API_URL } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import { Compass, Zap, HelpCircle, Trophy } from 'lucide-react';

const Home = ({ onSelectPost, onSelectCommunityById, onOpenAuthModal, refreshFeedTrigger }) => {
  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState('popular'); // 'popular' | 'latest'
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/posts?sort=${sort}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (err) {
      console.error('Error fetching home posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [sort, refreshFeedTrigger]);

  return (
    <div className="home-page-container">
      {/* 1. Feed Section */}
      <div className="feed-section">
        {/* Sort Bar */}
        <div className="sort-bar glass">
          <button 
            className={`sort-tab ${sort === 'popular' ? 'active' : ''}`}
            onClick={() => setSort('popular')}
          >
            <Trophy size={16} /> Popular
          </button>
          <button 
            className={`sort-tab ${sort === 'latest' ? 'active' : ''}`}
            onClick={() => setSort('latest')}
          >
            <Zap size={16} /> Latest
          </button>
        </div>

        {/* Posts Feed */}
        <div className="posts-feed">
          {loading ? (
            // Skeleton screens
            <div className="loading-skeletons">
              {[1, 2, 3].map(i => (
                <div key={i} className="post-skeleton glass">
                  <div className="skeleton skeleton-title"></div>
                  <div className="skeleton skeleton-text"></div>
                  <div className="skeleton skeleton-text short"></div>
                  <div className="skeleton skeleton-rect"></div>
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="no-posts glass">
              <Compass size={40} className="no-posts-icon" />
              <h3>Welcome to Reddit Clone MVP</h3>
              <p>There are no posts here yet. Be the first to create one!</p>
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

      {/* 2. Right Sidebar Panel */}
      <aside className="right-sidebar">
        <div className="right-sidebar-panel glass card-glow">
          <h3 className="panel-title">About This MVP</h3>
          <p className="panel-desc">
            A production-ready Reddit clone featuring authentication, subreddit creation, interactive upvoting/downvoting, and dynamic nested comments.
          </p>
          <div className="panel-divider"></div>
          <div className="panel-bullet">
            <Zap size={16} className="bullet-icon" />
            <div>
              <strong>Instant Updates:</strong>
              <span className="bullet-text">Optimistic UI rendering for instantaneous voting feedback.</span>
            </div>
          </div>
          <div className="panel-bullet">
            <Trophy size={16} className="bullet-icon" />
            <div>
              <strong>Auto-Caching Score:</strong>
              <span className="bullet-text">Cached scores on the backend for lighting-fast feed loads.</span>
            </div>
          </div>
        </div>

        <div className="right-sidebar-panel glass">
          <h3 className="panel-title">r/Rules</h3>
          <ul className="rules-list">
            <li>1. Be respectful to other creators.</li>
            <li>2. Share original links or text posts.</li>
            <li>3. Post content in appropriate subreddits.</li>
            <li>4. Upvote helpful ideas and enjoy the discussions!</li>
          </ul>
        </div>
      </aside>

      <style>{`
        .home-page-container {
          display: grid;
          grid-template-columns: 1fr 310px;
          gap: 20px;
          width: 100%;
        }

        @media (max-width: 1024px) {
          .home-page-container {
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

        /* Sort Bar */
        .sort-bar {
          display: flex;
          padding: 8px;
          border-radius: var(--radius-md);
          gap: 8px;
          border: 1px solid var(--border-color);
        }

        .sort-tab {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--text-secondary);
          border-radius: var(--radius-md);
          transition: var(--transition-fast);
        }

        .sort-tab:hover {
          background-color: var(--bg-secondary);
          color: var(--text-primary);
        }

        .sort-tab.active {
          background-color: var(--bg-tertiary);
          color: var(--accent-color);
        }

        /* Post Skeletons */
        .loading-skeletons {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .post-skeleton {
          padding: 20px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .post-skeleton .skeleton-rect {
          margin-top: 10px;
          height: 120px;
          border-radius: var(--radius-md);
        }

        /* No Posts */
        .no-posts {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 40px;
          text-align: center;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          gap: 12px;
        }

        .no-posts-icon {
          color: var(--accent-color);
        }

        .no-posts h3 {
          font-size: 1.3rem;
          font-weight: 700;
        }

        .no-posts p {
          color: var(--text-secondary);
          max-width: 320px;
          line-height: 1.4;
          font-size: 0.9rem;
        }

        /* Right Sidebar Panel styling */
        .right-sidebar {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .right-sidebar-panel {
          padding: 20px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
        }

        .panel-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 12px;
          letter-spacing: 0.2px;
        }

        .panel-desc {
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        .panel-divider {
          height: 1px;
          background-color: var(--border-color);
          margin: 16px 0;
        }

        .panel-bullet {
          display: flex;
          gap: 12px;
          margin-bottom: 14px;
          align-items: flex-start;
        }

        .bullet-icon {
          color: var(--accent-color);
          margin-top: 2px;
          flex-shrink: 0;
        }

        .panel-bullet strong {
          display: block;
          font-size: 0.85rem;
          color: var(--text-primary);
        }

        .bullet-text {
          font-size: 0.8rem;
          color: var(--text-secondary);
          line-height: 1.4;
          display: block;
          margin-top: 2px;
        }

        .rules-list {
          padding-left: 0;
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .rules-list li {
          font-size: 0.82rem;
          color: var(--text-secondary);
          line-height: 1.4;
        }

        .card-glow {
          box-shadow: 0 0 15px rgba(var(--accent-rgb), 0.05);
        }
      `}</style>
    </div>
  );
};

export default Home;
