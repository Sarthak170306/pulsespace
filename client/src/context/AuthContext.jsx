import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext(null);

export const API_URL = 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [myVotes, setMyVotes] = useState({}); // { [postId]: voteType }

  // Load user profile on mount if token exists
  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
          // Fetch user's votes
          fetchMyVotes(token);
        } else {
          // Token expired or invalid
          logout();
        }
      } catch (err) {
        console.error('Error loading user profile:', err);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  const fetchMyVotes = async (authToken) => {
    try {
      const res = await fetch(`${API_URL}/posts/my/votes`, {
        headers: {
          'Authorization': `Bearer ${authToken || token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        // Convert array [{ post_id: 1, vote_type: 1 }] to map { 1: 1 }
        const votesMap = {};
        data.forEach(v => {
          votesMap[v.post_id] = v.vote_type;
        });
        setMyVotes(votesMap);
      }
    } catch (err) {
      console.error('Error loading user votes:', err);
    }
  };

  const login = async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Login failed');
    }

    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);
    fetchMyVotes(data.token);
    return data.user;
  };

  const register = async (username, email, password) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, email, password })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Registration failed');
    }

    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);
    setMyVotes({});
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setMyVotes({});
  };

  const updateLocalVote = (postId, voteType) => {
    setMyVotes(prev => ({
      ...prev,
      [postId]: voteType
    }));
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      register,
      logout,
      myVotes,
      updateLocalVote,
      fetchMyVotes
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
