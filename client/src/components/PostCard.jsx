import React, { useState } from 'react';
import { useAuth, API_URL } from '../context/AuthContext';
import { ArrowBigUp, ArrowBigDown, MessageSquare, ExternalLink, Calendar, User } from 'lucide-react';

const PostCard = ({ post, onSelectPost, onSelectCommunityById, onOpenAuthModal }) => {
  const { user, token, myVotes, updateLocalVote } = useAuth();
  
  const [localScore, setLocalScore] = useState(post.vote_score || 0);
  const activeVote = myVotes[post.id] || 0; 

  const handleVote = async (type) => {
    if (!user) {
      onOpenAuthModal();
      return;
    }

    const targetVoteType = activeVote === type ? 0 : type;

    let scoreDiff = 0;
    if (activeVote === type) {
      scoreDiff = -type; 
    } else {
      scoreDiff = type - activeVote; 
    }

    setLocalScore(prev => prev + scoreDiff);
    updateLocalVote(post.id, targetVoteType);

    try {
      const res = await fetch(`${API_URL}/posts/${post.id}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ voteType: targetVoteType })
      });

      if (!res.ok) {
        const data = await res.json();
        setLocalScore(prev => prev - scoreDiff);
        updateLocalVote(post.id, activeVote);
        console.error('Voting failed:', data.error);
      }
    } catch (err) {
      setLocalScore(prev => prev - scoreDiff);
      updateLocalVote(post.id, activeVote);
      console.error('Voting error:', err);
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <article className="post-card glass card-glow">
      {/* 1. Left Voting Column */}
      <div className="vote-column">
        <button 
          className={`vote-btn upvote ${activeVote === 1 ? 'active' : ''}`}
          onClick={() => handleVote(1)}
          aria-label="Upvote"
        >
          <ArrowBigUp size={22} fill={activeVote === 1 ? 'var(--upvote-color)' : 'none'} />
        </button>
        <span className={`vote-score ${activeVote === 1 ? 'upvoted' : activeVote === -1 ? 'downvoted' : ''}`}>
          {localScore}
        </span>
        <button 
          className={`vote-btn downvote ${activeVote === -1 ? 'active' : ''}`}
          onClick={() => handleVote(-1)}
          aria-label="Downvote"
        >
          <ArrowBigDown size={22} fill={activeVote === -1 ? 'var(--downvote-color)' : 'none'} />
        </button>
      </div>

      {/* 2. Right Content Block */}
      <div className="post-content-area">
        {/* Meta Info */}
        <div className="post-meta">
          <button 
            className="meta-community"
            onClick={(e) => {
              e.stopPropagation();
              onSelectCommunityById(post.community_id, post.community_name);
            }}
          >
            p/{post.community_name}
          </button>
          <span className="meta-dot">•</span>
          <span className="meta-author" title="Author">
            <User size={12} className="meta-icon" /> u/{post.author_name}
          </span>
          <span className="meta-dot">•</span>
          <span className="meta-date">
            <Calendar size={12} className="meta-icon" /> {formatDate(post.created_at)}
          </span>
        </div>

        {/* Post Title */}
        <h2 className="post-title" onClick={() => onSelectPost(post)}>
          {post.title}
        </h2>

        {/* Post Body (Conditional rendering by type) */}
        <div className="post-body-container" onClick={() => onSelectPost(post)}>
          {post.post_type === 'text' && post.content && (
            <p className="post-body-text">{post.content}</p>
          )}

          {post.post_type === 'image' && post.content && (
            <div className="post-body-image">
              <img src={post.content} alt={post.title} onError={(e) => { e.target.style.display = 'none'; }} />
            </div>
          )}

          {post.post_type === 'link' && post.content && (
            <a 
              href={post.content} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="post-body-link"
              onClick={(e) => e.stopPropagation()}
            >
              <span>{post.content}</span>
              <ExternalLink size={14} />
            </a>
          )}
        </div>

        {/* Post Footer */}
        <div className="post-footer">
          <button className="footer-action-btn comments-btn" onClick={() => onSelectPost(post)}>
            <MessageSquare size={16} />
            <span>{post.comments_count || 0} Comments</span>
          </button>
        </div>
      </div>

      <style>{`
        .post-card {
          display: flex;
          border-radius: var(--radius-md);
          overflow: hidden;
          transition: var(--transition-normal);
          margin-bottom: 16px;
          border: 1px solid var(--border-color);
        }

        /* Vote Column */
        .vote-column {
          background-color: rgba(8, 13, 26, 0.4);
          width: 50px;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 16px 0;
          gap: 6px;
          border-right: 1px solid var(--border-color);
        }

        .vote-btn {
          color: var(--text-secondary);
          transition: var(--transition-fast);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-sm);
          width: 34px;
          height: 34px;
        }

        .vote-btn:hover {
          background-color: var(--bg-tertiary);
        }

        .vote-btn.upvote:hover, .vote-btn.upvote.active {
          color: var(--upvote-color);
          filter: drop-shadow(0 0 4px rgba(244, 63, 94, 0.4));
        }

        .vote-btn.downvote:hover, .vote-btn.downvote.active {
          color: var(--downvote-color);
          filter: drop-shadow(0 0 4px rgba(6, 182, 212, 0.4));
        }

        .vote-score {
          font-size: 0.85rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .vote-score.upvoted {
          color: var(--upvote-color);
        }

        .vote-score.downvoted {
          color: var(--downvote-color);
        }

        /* Post Content Area */
        .post-content-area {
          flex: 1;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          overflow: hidden;
        }

        /* Meta styling */
        .post-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .meta-community {
          font-weight: 800;
          color: var(--text-primary);
          transition: var(--transition-fast);
        }

        .meta-community:hover {
          color: var(--accent-color);
          text-decoration: underline;
        }

        .meta-dot {
          color: var(--text-muted);
        }

        .meta-author, .meta-date {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .meta-icon {
          color: var(--text-muted);
        }

        /* Post Title styling */
        .post-title {
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.4;
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .post-title:hover {
          color: var(--accent-color);
        }

        /* Post Body content */
        .post-body-container {
          cursor: pointer;
        }

        .post-body-text {
          font-size: 0.95rem;
          color: var(--text-secondary);
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 4;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .post-body-image {
          max-height: 440px;
          border-radius: var(--radius-md);
          overflow: hidden;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          display: flex;
          justify-content: center;
        }

        .post-body-image img {
          max-width: 100%;
          max-height: 440px;
          object-fit: contain;
        }

        .post-body-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 18px;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-size: 0.85rem;
          color: var(--accent-color);
          font-weight: 700;
          width: fit-content;
          max-width: 100%;
          transition: var(--transition-normal);
        }

        .post-body-link span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .post-body-link:hover {
          background-color: var(--bg-tertiary);
          border-color: rgba(99, 102, 241, 0.4);
          transform: translateX(2px);
        }

        /* Post Footer */
        .post-footer {
          display: flex;
          align-items: center;
          margin-top: 6px;
        }

        .footer-action-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--text-secondary);
          transition: var(--transition-fast);
        }

        .footer-action-btn:hover {
          background-color: var(--bg-tertiary);
          color: white;
          border-color: rgba(99, 102, 241, 0.2);
        }
      `}</style>
    </article>
  );
};

export default PostCard;
