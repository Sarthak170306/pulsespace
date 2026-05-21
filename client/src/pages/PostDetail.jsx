import React, { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import { ArrowLeft, MessageSquare, CornerDownRight, MessageCircle } from 'lucide-react';

const PostDetail = ({ post, onBack, onSelectCommunityById, onOpenAuthModal }) => {
  const { user, token } = useAuth();
  const [fullPost, setFullPost] = useState(post);
  const [comments, setComments] = useState([]);
  const [commentTree, setCommentTree] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [activeReplyId, setActiveReplyId] = useState(null); // id of comment currently replying to
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchPostDetails = async () => {
    try {
      // 1. Fetch updated post details
      const postRes = await fetch(`${API_URL}/posts/${post.id}`);
      if (postRes.ok) {
        const postData = await postRes.json();
        setFullPost(postData);
      }

      // 2. Fetch comments list
      const commentsRes = await fetch(`${API_URL}/comments/${post.id}`);
      if (commentsRes.ok) {
        const commentsData = await commentsRes.json();
        setComments(commentsData);
        setCommentTree(buildTree(commentsData));
      }
    } catch (err) {
      console.error('Error fetching post details page:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPostDetails();
  }, [post.id]);

  // Recursively build nested comment tree from flat list
  const buildTree = (list) => {
    const map = {};
    const roots = [];
    
    list.forEach(c => {
      map[c.id] = { ...c, replies: [] };
    });
    
    list.forEach(c => {
      const item = map[c.id];
      if (c.parent_comment_id) {
        const parent = map[c.parent_comment_id];
        if (parent) {
          parent.replies.push(item);
        } else {
          roots.push(item);
        }
      } else {
        roots.push(item);
      }
    });
    
    return roots;
  };

  // Add a top-level comment
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!user) {
      onOpenAuthModal();
      return;
    }
    if (!newCommentText.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/comments/${post.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: newCommentText })
      });

      if (res.ok) {
        const addedComment = await res.json();
        const updatedList = [...comments, addedComment];
        setComments(updatedList);
        setCommentTree(buildTree(updatedList));
        setNewCommentText('');
        // Update comments count locally
        setFullPost(prev => ({ ...prev, comments_count: (prev.comments_count || 0) + 1 }));
      }
    } catch (err) {
      console.error('Error adding comment:', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Add a nested reply
  const handleAddReply = async (parentCommentId) => {
    if (!user) {
      onOpenAuthModal();
      return;
    }
    if (!replyText.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/comments/${post.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          content: replyText,
          parentCommentId: parentCommentId
        })
      });

      if (res.ok) {
        const addedReply = await res.json();
        const updatedList = [...comments, addedReply];
        setComments(updatedList);
        setCommentTree(buildTree(updatedList));
        setReplyText('');
        setActiveReplyId(null);
        // Update comments count locally
        setFullPost(prev => ({ ...prev, comments_count: (prev.comments_count || 0) + 1 }));
      }
    } catch (err) {
      console.error('Error adding reply:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Recursive Comment Node Component for rendering the thread
  const CommentNode = ({ node, depth = 0 }) => {
    const isReplying = activeReplyId === node.id;

    return (
      <div className="comment-node-wrapper" style={{ borderLeft: depth > 0 ? '1px dashed var(--border-color)' : 'none' }}>
        <div className="comment-card">
          <div className="comment-meta">
            <span className="c-author">u/{node.author_name}</span>
            <span className="c-dot">•</span>
            <span className="c-date">{formatDate(node.created_at)}</span>
          </div>
          
          <p className="comment-content">{node.content}</p>

          <div className="comment-actions">
            <button 
              className="action-link-btn"
              onClick={() => {
                if (!user) {
                  onOpenAuthModal();
                  return;
                }
                setActiveReplyId(isReplying ? null : node.id);
                setReplyText('');
              }}
            >
              <CornerDownRight size={14} /> Reply
            </button>
          </div>

          {/* Nested Reply Textarea */}
          {isReplying && (
            <div className="reply-input-box">
              <textarea 
                rows={3}
                placeholder={`Reply to u/${node.author_name}...`}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                autoFocus
              />
              <div className="reply-actions">
                <button className="btn btn-secondary cancel-btn" onClick={() => setActiveReplyId(null)}>
                  Cancel
                </button>
                <button 
                  className="btn btn-primary submit-btn" 
                  onClick={() => handleAddReply(node.id)}
                  disabled={submitting || !replyText.trim()}
                >
                  {submitting ? 'Replying...' : 'Submit'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Render Nested Replies recursively */}
        {node.replies && node.replies.length > 0 && (
          <div className="nested-comments">
            {node.replies.map(reply => (
              <CommentNode key={reply.id} node={reply} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="post-detail-page">
      {/* Back Button */}
      <button className="back-link btn" onClick={onBack}>
        <ArrowLeft size={16} /> Back to Feed
      </button>

      {/* Render Full Post */}
      <PostCard 
        post={fullPost}
        onSelectPost={() => {}}
        onSelectCommunityById={onSelectCommunityById}
        onOpenAuthModal={onOpenAuthModal}
      />

      {/* Comments Area Container */}
      <div className="comments-container glass">
        <h3 className="comments-header-title">
          <MessageSquare size={18} /> Discussion ({fullPost.comments_count || 0})
        </h3>

        {/* Root Comment Form */}
        <form onSubmit={handleAddComment} className="root-comment-form">
          <div className="comment-box-wrapper">
            <textarea 
              rows={4}
              placeholder={user ? "What are your thoughts on this?" : "Please log in to add a comment..."}
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              disabled={!user}
            />
            {user ? (
              <button 
                type="submit" 
                disabled={submitting || !newCommentText.trim()}
                className="btn btn-primary comment-submit-btn"
              >
                {submitting ? 'Adding...' : 'Comment'}
              </button>
            ) : (
              <button 
                type="button" 
                onClick={onOpenAuthModal}
                className="btn btn-secondary comment-submit-btn"
              >
                Log In
              </button>
            )}
          </div>
        </form>

        {/* Comment Thread Tree */}
        <div className="comment-threads">
          {loading ? (
            <div className="comments-loading">
              <div className="skeleton comment-skeleton"></div>
              <div className="skeleton comment-skeleton" style={{ marginLeft: '20px' }}></div>
              <div className="skeleton comment-skeleton"></div>
            </div>
          ) : commentTree.length === 0 ? (
            <div className="no-comments">
              <MessageCircle size={36} className="no-comments-icon" />
              <p>No comments yet. Start the conversation!</p>
            </div>
          ) : (
            commentTree.map(rootComment => (
              <CommentNode key={rootComment.id} node={rootComment} />
            ))
          )}
        </div>
      </div>

      <style>{`
        .post-detail-page {
          display: flex;
          flex-direction: column;
          gap: 15px;
          width: 100%;
        }

        .back-link {
          color: var(--text-secondary);
          width: fit-content;
          padding: 8px 16px;
          margin-bottom: 5px;
        }

        .back-link:hover {
          color: var(--text-primary);
          background-color: var(--bg-secondary);
        }

        /* Comments Container Box */
        .comments-container {
          padding: 24px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .comments-header-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text-primary);
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 12px;
        }

        /* Root Comment Input Form */
        .root-comment-form {
          width: 100%;
        }

        .comment-box-wrapper {
          display: flex;
          flex-direction: column;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          overflow: hidden;
          transition: var(--transition-fast);
        }

        .comment-box-wrapper:focus-within {
          border-color: var(--accent-color);
        }

        .comment-box-wrapper textarea {
          width: 100%;
          padding: 16px;
          background: none;
          border: none;
          font-size: 0.95rem;
          line-height: 1.5;
          resize: vertical;
        }

        .comment-submit-btn {
          align-self: flex-end;
          margin: 10px;
          padding: 8px 20px;
          font-size: 0.85rem;
        }

        /* Comment Tree rendering nodes */
        .comment-threads {
          margin-top: 10px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .comment-node-wrapper {
          padding-left: 12px;
          margin-top: 12px;
        }

        .comment-node-wrapper:first-child {
          margin-top: 0;
        }

        .comment-card {
          background-color: rgba(13, 18, 31, 0.4);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          position: relative;
        }

        .comment-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8rem;
        }

        .c-author {
          font-weight: 700;
          color: var(--text-primary);
        }

        .c-dot {
          color: var(--text-muted);
        }

        .c-date {
          color: var(--text-secondary);
        }

        .comment-content {
          font-size: 0.92rem;
          color: var(--text-secondary);
          line-height: 1.5;
          white-space: pre-wrap;
        }

        .comment-actions {
          display: flex;
          gap: 15px;
        }

        .action-link-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
          transition: var(--transition-fast);
        }

        .action-link-btn:hover {
          color: var(--accent-color);
        }

        /* Nested Reply Textbox inside comment */
        .reply-input-box {
          margin-top: 10px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 12px;
        }

        .reply-input-box textarea {
          width: 100%;
          background: none;
          border: none;
          font-size: 0.9rem;
          line-height: 1.4;
          resize: vertical;
        }

        .reply-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
        }

        .reply-actions .btn {
          padding: 6px 12px;
          font-size: 0.8rem;
        }

        /* Nested children tree container */
        .nested-comments {
          margin-top: 4px;
        }

        /* Loading Skeletons */
        .comments-loading {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .comment-skeleton {
          height: 60px;
          border-radius: var(--radius-md);
        }

        /* No Comments */
        .no-comments {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px;
          text-align: center;
          gap: 8px;
          color: var(--text-secondary);
        }

        .no-comments-icon {
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
};

export default PostDetail;
