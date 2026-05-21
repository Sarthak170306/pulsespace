import React, { useState, useEffect } from 'react';
import { useAuth, API_URL } from '../context/AuthContext';
import { X, FileText, Image, Link, ChevronDown } from 'lucide-react';

const CreatePostModal = ({ isOpen, onClose, onCreated, selectedCommunityId = '' }) => {
  const { token } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [communityId, setCommunityId] = useState(selectedCommunityId);
  const [activeTab, setActiveTab] = useState('text'); 
  const [title, setTitle] = useState('');
  const [textContent, setTextContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    
    const fetchCommunities = async () => {
      try {
        const res = await fetch(`${API_URL}/communities`);
        if (res.ok) {
          const data = await res.json();
          setCommunities(data);
          if (!selectedCommunityId && data.length > 0) {
            setCommunityId(data[0].id);
          } else {
            setCommunityId(selectedCommunityId);
          }
        }
      } catch (err) {
        console.error('Error fetching communities for selector:', err);
      }
    };

    fetchCommunities();
  }, [isOpen, selectedCommunityId]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!communityId) {
      setError('Please select a channel to post to.');
      return;
    }

    setSubmitting(true);
    let content = textContent;
    if (activeTab === 'image') content = imageUrl;
    if (activeTab === 'link') content = linkUrl;

    try {
      const res = await fetch(`${API_URL}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          content,
          postType: activeTab,
          communityId: parseInt(communityId)
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create post');
      }

      setTitle('');
      setTextContent('');
      setImageUrl('');
      setLinkUrl('');
      onCreated(data); 
      onClose();
    } catch (err) {
      setError(err.message || 'An error occurred while publishing post.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass">
        <button className="modal-close btn-icon" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="modal-header">
          <h2>Create a Pulse Post</h2>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="form-error">{error}</div>}

          {/* Community Selector */}
          <div className="form-group">
            <label>Choose a Pulse Channel</label>
            <div className="select-wrapper">
              <select 
                value={communityId} 
                onChange={(e) => setCommunityId(e.target.value)}
                required
              >
                <option value="" disabled>Select a channel...</option>
                {communities.map(c => (
                  <option key={c.id} value={c.id}>p/{c.name}</option>
                ))}
              </select>
              <ChevronDown className="select-icon" size={16} />
            </div>
          </div>

          {/* Post Type Selector Tabs */}
          <div className="post-tabs">
            <button 
              type="button"
              className={`post-tab ${activeTab === 'text' ? 'active' : ''}`}
              onClick={() => setActiveTab('text')}
            >
              <FileText size={16} /> Text
            </button>
            <button 
              type="button"
              className={`post-tab ${activeTab === 'image' ? 'active' : ''}`}
              onClick={() => setActiveTab('image')}
            >
              <Image size={16} /> Image URL
            </button>
            <button 
              type="button"
              className={`post-tab ${activeTab === 'link' ? 'active' : ''}`}
              onClick={() => setActiveTab('link')}
            >
              <Link size={16} /> Link URL
            </button>
          </div>

          {/* Title Input */}
          <div className="form-group">
            <input 
              type="text" 
              required 
              placeholder="An interesting title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="title-input"
            />
          </div>

          {/* Dynamic Content Fields */}
          {activeTab === 'text' && (
            <div className="form-group">
              <textarea 
                rows={5}
                placeholder="Text content (optional)..."
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                className="content-textarea"
              />
            </div>
          )}

          {activeTab === 'image' && (
            <div className="form-group">
              <input 
                type="url" 
                required 
                placeholder="Paste your image URL here..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="url-input"
              />
            </div>
          )}

          {activeTab === 'link' && (
            <div className="form-group">
              <input 
                type="url" 
                required 
                placeholder="Paste your link URL here..."
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                className="url-input"
              />
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn btn-primary submit-btn">
            {submitting ? 'Posting...' : 'Post Now'}
          </button>
        </form>
      </div>

      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(3, 5, 10, 0.85);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-content {
          width: 100%;
          max-width: 580px;
          padding: 30px;
          border-radius: var(--radius-lg);
          position: relative;
          box-shadow: var(--shadow-lg);
        }

        .modal-close {
          position: absolute;
          top: 15px;
          right: 15px;
        }

        .modal-header h2 {
          font-size: 1.4rem;
          font-weight: 700;
          margin-bottom: 20px;
        }

        .modal-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .form-group label {
          font-size: 0.85rem;
          font-weight: 500;
          color: var(--text-secondary);
        }

        /* Custom Select */
        .select-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .select-wrapper select {
          width: 100%;
          padding: 12px 16px;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-size: 0.95rem;
          appearance: none;
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .select-wrapper select:focus {
          border-color: var(--accent-color);
        }

        .select-icon {
          position: absolute;
          right: 16px;
          color: var(--text-secondary);
          pointer-events: none;
        }

        /* Post tabs styling */
        .post-tabs {
          display: flex;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          overflow: hidden;
        }

        .post-tab {
          flex: 1;
          padding: 12px;
          font-weight: 700;
          font-size: 0.9rem;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border-bottom: 3px solid transparent;
          transition: var(--transition-fast);
        }

        .post-tab.active {
          color: var(--text-primary);
          background-color: var(--bg-tertiary);
          border-bottom-color: var(--accent-color);
        }

        .post-tab:hover:not(.active) {
          color: var(--text-primary);
        }

        /* Custom Inputs */
        .title-input {
          width: 100%;
          padding: 12px 16px;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-size: 1.1rem;
          font-weight: 700;
          transition: var(--transition-fast);
        }

        .title-input:focus {
          border-color: var(--accent-color);
        }

        .content-textarea {
          width: 100%;
          padding: 16px;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-size: 0.95rem;
          line-height: 1.5;
          resize: vertical;
          transition: var(--transition-fast);
        }

        .content-textarea:focus {
          border-color: var(--accent-color);
        }

        .url-input {
          width: 100%;
          padding: 12px 16px;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-size: 0.95rem;
          transition: var(--transition-fast);
        }

        .url-input:focus {
          border-color: var(--accent-color);
        }

        .form-error {
          background-color: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          color: #f87171;
          padding: 12px;
          border-radius: var(--radius-md);
          font-size: 0.9rem;
          font-weight: 500;
        }

        .submit-btn {
          margin-top: 10px;
          width: 100%;
          padding: 12px;
        }
      `}</style>
    </div>
  );
};

export default CreatePostModal;
