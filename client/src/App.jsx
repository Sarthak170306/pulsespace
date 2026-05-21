import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import CommunityDetail from './pages/CommunityDetail';
import PostDetail from './pages/PostDetail';
import AuthModal from './components/AuthModal';
import CreatePostModal from './components/CreatePostModal';
import CreateCommunityModal from './components/CreateCommunityModal';

const AppContent = () => {
  // Navigation Page States
  const [currentPage, setCurrentPage] = useState('home'); // 'home' | 'community' | 'post-detail'
  const [activeCommunity, setActiveCommunity] = useState(null); // Selected community object
  const [activePost, setActivePost] = useState(null); // Selected post object

  // Modals States
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [createPostModalOpen, setCreatePostModalOpen] = useState(false);
  const [createCommunityModalOpen, setCreateCommunityModalOpen] = useState(false);

  // Trigger feeds reload
  const [refreshFeedTrigger, setRefreshFeedTrigger] = useState(0);
  const [sidebarActiveTab, setSidebarActiveTab] = useState('home'); // 'home' | 'popular'

  const handleNavigateHome = () => {
    setCurrentPage('home');
    setActiveCommunity(null);
    setActivePost(null);
    setSidebarActiveTab('home');
  };

  const handleSelectCommunity = (comm) => {
    if (comm) {
      setActiveCommunity(comm);
      setCurrentPage('community');
      setActivePost(null);
    } else {
      handleNavigateHome();
    }
  };

  const handleSelectCommunityById = (id, name) => {
    handleSelectCommunity({ id, name });
  };

  const handleSelectPost = (post) => {
    setActivePost(post);
    setCurrentPage('post-detail');
  };

  const handlePostCreated = () => {
    // Increment trigger to refresh feed
    setRefreshFeedTrigger(prev => prev + 1);
    
    // Dispatch event to refresh Sidebar post counts
    window.dispatchEvent(new Event('refreshCommunities'));
    
    // If we created a post, navigate to where it will display (either home or specific community)
    if (currentPage === 'post-detail') {
      setCurrentPage(activeCommunity ? 'community' : 'home');
    }
  };

  const handleCommunityCreated = (newComm) => {
    // Dispatch event to refresh Sidebar list
    window.dispatchEvent(new Event('refreshCommunities'));
    
    // Navigate to the newly created community!
    handleSelectCommunity(newComm);
  };

  return (
    <div className="app-container">
      {/* 1. Navbar header */}
      <Navbar 
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenCreatePost={() => setCreatePostModalOpen(true)}
        onOpenCreateCommunity={() => setCreateCommunityModalOpen(true)}
        onNavigateHome={handleNavigateHome}
      />

      {/* 2. Main content grids */}
      <main className="main-layout">
        {/* Sidebar Left Column */}
        <Sidebar 
          onSelectCommunity={handleSelectCommunity}
          activeCommunityName={activeCommunity ? activeCommunity.name : null}
          activeTab={sidebarActiveTab}
          onSelectTab={(tab) => {
            setSidebarActiveTab(tab);
            setCurrentPage('home');
            setActiveCommunity(null);
            setActivePost(null);
          }}
          onOpenCreateCommunity={() => setCreateCommunityModalOpen(true)}
        />

        {/* Dynamic Center Page Feed */}
        <section className="center-content">
          {currentPage === 'home' && (
            <Home 
              onSelectPost={handleSelectPost}
              onSelectCommunityById={handleSelectCommunityById}
              onOpenAuthModal={() => setAuthModalOpen(true)}
              refreshFeedTrigger={refreshFeedTrigger}
            />
          )}

          {currentPage === 'community' && activeCommunity && (
            <CommunityDetail 
              communityName={activeCommunity.name}
              onSelectPost={handleSelectPost}
              onSelectCommunityById={handleSelectCommunityById}
              onOpenAuthModal={() => setAuthModalOpen(true)}
              refreshFeedTrigger={refreshFeedTrigger}
            />
          )}

          {currentPage === 'post-detail' && activePost && (
            <PostDetail 
              post={activePost}
              onBack={() => {
                setActivePost(null);
                setCurrentPage(activeCommunity ? 'community' : 'home');
              }}
              onSelectCommunityById={handleSelectCommunityById}
              onOpenAuthModal={() => setAuthModalOpen(true)}
            />
          )}
        </section>
      </main>

      {/* 3. Popups/Modals overlay */}
      <AuthModal 
        isOpen={authModalOpen} 
        onClose={() => setAuthModalOpen(false)} 
      />

      <CreatePostModal 
        isOpen={createPostModalOpen}
        onClose={() => setCreatePostModalOpen(false)}
        onCreated={handlePostCreated}
        selectedCommunityId={activeCommunity ? activeCommunity.id : ''}
      />

      <CreateCommunityModal 
        isOpen={createCommunityModalOpen}
        onClose={() => setCreateCommunityModalOpen(false)}
        onCreated={handleCommunityCreated}
      />

      <style>{`
        .center-content {
          width: 100%;
          min-width: 0; /* Prevents flex children from stretching outside view */
        }
      `}</style>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
