import React, { useState } from 'react';
import { useAuth, API_URL } from '../context/AuthContext';
import { X, Globe } from 'lucide-react';

const CreateCommunityModal = ({ isOpen, onClose, onCreated }) => {
  const { token } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/communities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, description })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create channel');
      }

      setName('');
      setDescription('');
      onCreated(data); 
      onClose();
    } catch (err) {
      setError(err.message || 'Error occurred while creating channel.');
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
          <Globe className="header-icon" size={24} />
          <h2>Create a Pulse Channel</h2>
        </div>

        <p className="modal-subtitle">
          Channels are custom hubs for discussions. Names are unique, lowercase, and cannot contain spaces.
        </p>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label>Channel Name</label>
            <div className="input-prefix-wrapper">
              <span className="prefix">p/</span>
              <input 
                type="text" 
                required 
                placeholder="e.g. tech-news"
                value={name}
                onChange={(e) => setName(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea 
              rows={4}
              placeholder="Tell us what this channel is about..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary submit-btn">
            {submitting ? 'Creating...' : 'Create Channel'}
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
          max-width: 480px;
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

        .modal-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
        }

        .header-icon {
          color: var(--accent-color);
        }

        .modal-header h2 {
          font-size: 1.4rem;
          font-weight: 700;
        }

        .modal-subtitle {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-bottom: 20px;
          line-height: 1.4;
        }

        .modal-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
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

        .input-prefix-wrapper {
          display: flex;
          align-items: center;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          overflow: hidden;
          transition: var(--transition-fast);
        }

        .input-prefix-wrapper:focus-within {
          border-color: var(--accent-color);
          box-shadow: 0 0 0 2px rgba(var(--accent-rgb), 0.15);
        }

        .prefix {
          padding-left: 16px;
          color: var(--text-muted);
          font-weight: 700;
          font-size: 0.95rem;
        }

        .input-prefix-wrapper input {
          width: 100%;
          padding: 12px 16px 12px 4px;
          background: none;
          border: none;
          font-size: 0.95rem;
        }

        .form-group textarea {
          width: 100%;
          padding: 12px 16px;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-size: 0.95rem;
          resize: vertical;
          transition: var(--transition-fast);
        }

        .form-group textarea:focus {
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

export default CreateCommunityModal;
